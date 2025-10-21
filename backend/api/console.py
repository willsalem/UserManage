from flask import Blueprint, request, jsonify, current_app
from flask_socketio import emit, join_room, leave_room
import subprocess
import os
import threading
import time
import pty
import select
import termios
import struct
import fcntl
import uuid
from datetime import datetime
import json


console_bp = Blueprint('console', __name__)


# Dictionnaire global pour stocker les sessions de terminal
terminal_sessions = {}

class TerminalSession:
    def __init__(self, session_id, user_id=None):
        self.session_id = session_id
        self.user_id = user_id
        self.master_fd = None
        self.slave_fd = None
        self.process = None
        self.thread = None
        self.running = False
        self.history = []
        self.created_at = datetime.now()
        self.last_activity = datetime.now()
        # FIX: Utiliser un répertoire qui existe vraiment
        self.current_directory = self.get_safe_home_directory()
        
    def get_safe_home_directory(self):
        """Retourne un répertoire de travail sûr qui existe"""
        possible_dirs = [
            os.path.expanduser('~'),  # Répertoire home de l'utilisateur
            os.getcwd(),              # Répertoire courant
            '/tmp',                   # Répertoire temporaire
            '/'                       # Répertoire racine (dernier recours)
        ]
        
        for directory in possible_dirs:
            if os.path.exists(directory) and os.path.isdir(directory):
                try:
                    # Tester si on peut y accéder
                    os.listdir(directory)
                    current_app.logger.info(f"Utilisation du répertoire de travail: {directory}")
                    return directory
                except (PermissionError, OSError):
                    continue
        
        # Si aucun répertoire n'est accessible, utiliser /tmp par défaut
        current_app.logger.warning("Aucun répertoire sûr trouvé, utilisation de /tmp")
        return '/tmp'
        
    def start(self):
        """Démarre une nouvelle session de terminal"""
        try:
            current_app.logger.info(f"Démarrage de la session terminal {self.session_id}")
            
            # Vérifier que le répertoire de travail existe
            if not os.path.exists(self.current_directory):
                current_app.logger.warning(f"Répertoire {self.current_directory} n'existe pas, utilisation d'un répertoire alternatif")
                self.current_directory = self.get_safe_home_directory()
            
            # Créer un pseudo-terminal
            self.master_fd, self.slave_fd = pty.openpty()
            
            # Configurer le terminal
            self.setup_terminal()
            
            # Préparer l'environnement
            env = dict(os.environ)
            env.update({
                'TERM': 'xterm-256color',
                'PS1': r'\[\033[01;32m\]\u@console\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\$ ',
                'HISTSIZE': '1000',
                'HISTFILESIZE': '2000',
                'HOME': self.current_directory,  # FIX: Définir HOME explicitement
                'PWD': self.current_directory    # FIX: Définir PWD explicitement
            })
            
            # Démarrer le processus bash
            self.process = subprocess.Popen(
                ['/bin/bash', '--login', '-i'],
                stdin=self.slave_fd,
                stdout=self.slave_fd,
                stderr=self.slave_fd,
                preexec_fn=os.setsid,
                cwd=self.current_directory,
                env=env
            )
            
            self.running = True
            
            # Démarrer le thread de lecture
            self.thread = threading.Thread(target=self.read_output, daemon=True)
            self.thread.start()
            
            current_app.logger.info(f"Session {self.session_id} démarrée avec succès (PID: {self.process.pid})")
            return True
            
        except Exception as e:
            current_app.logger.error(f"Erreur lors du démarrage de la session {self.session_id}: {e}")
            self.cleanup_on_error()
            return False
    
    def cleanup_on_error(self):
        """Nettoie les ressources en cas d'erreur"""
        if self.master_fd:
            try:
                os.close(self.master_fd)
            except:
                pass
            self.master_fd = None
            
        if self.slave_fd:
            try:
                os.close(self.slave_fd)
            except:
                pass
            self.slave_fd = None
    
    def setup_terminal(self):
        """Configure les paramètres du terminal"""
        try:
            # Définir la taille du terminal (24 lignes, 80 colonnes)
            winsize = struct.pack('HHHH', 24, 80, 0, 0)
            fcntl.ioctl(self.master_fd, termios.TIOCSWINSZ, winsize)
            
        except Exception as e:
            current_app.logger.warning(f"Erreur lors de la configuration du terminal {self.session_id}: {e}")
    
    def read_output(self):
        """Lit la sortie du terminal et l'envoie au client"""
        from app import socketio  # Import local pour éviter les imports circulaires
        
        while self.running and self.process and self.process.poll() is None:
            try:
                # Vérifier s'il y a des données à lire avec timeout
                ready, _, _ = select.select([self.master_fd], [], [], 0.1)
                
                if ready:
                    try:
                        data = os.read(self.master_fd, 1024)
                        if data:
                            output = data.decode('utf-8', errors='ignore')
                            
                            # Envoyer la sortie au client via WebSocket
                            socketio.emit('terminal_output', {
                                'session_id': self.session_id,
                                'output': output,
                                'timestamp': datetime.now().isoformat()
                            }, room=self.session_id)
                            
                            # Mettre à jour l'activité
                            self.last_activity = datetime.now()
                            
                    except OSError as e:
                        if e.errno != 5:  # Ignore "Input/output error" qui est normal à la fermeture
                            current_app.logger.warning(f"Erreur de lecture pour la session {self.session_id}: {e}")
                        break
                        
            except Exception as e:
                current_app.logger.error(f"Erreur dans read_output pour la session {self.session_id}: {e}")
                break

        current_app.logger.info(f"Thread de lecture terminé pour la session {self.session_id}")

    def write_input(self, data):
        """Écrit des données dans le terminal"""
        try:
            if self.master_fd and self.running:
                os.write(self.master_fd, data.encode('utf-8'))
                
                # Ajouter à l'historique si c'est une commande complète
                if data.endswith('\n'):
                    command = data.strip()
                    if command and len(command) > 0:
                        # Éviter les doublons récents
                        if not self.history or self.history[-1].get('command') != command:
                            self.history.append({
                                'command': command,
                                'timestamp': datetime.now().isoformat(),
                                'user_id': self.user_id
                            })
                            
                            # Limiter l'historique à 100 commandes
                            if len(self.history) > 100:
                                self.history = self.history[-100:]
                            
                            current_app.logger.info(f"Commande exécutée dans la session {self.session_id}: {command}")
                
                # Mettre à jour l'activité
                self.last_activity = datetime.now()
                
        except Exception as e:
            current_app.logger.error(f"Erreur lors de l'écriture dans la session {self.session_id}: {e}")
    
    def resize(self, rows, cols):
        """Redimensionne le terminal"""
        try:
            if self.master_fd:
                winsize = struct.pack('HHHH', rows, cols, 0, 0)
                fcntl.ioctl(self.master_fd, termios.TIOCSWINSZ, winsize)
                current_app.logger.debug(f"Terminal {self.session_id} redimensionné: {rows}x{cols}")
        except Exception as e:
            current_app.logger.warning(f"Erreur lors du redimensionnement du terminal {self.session_id}: {e}")
    
    def stop(self):
        """Arrête la session de terminal"""
        current_app.logger.info(f"Arrêt de la session {self.session_id}")
        
        self.running = False
        
        # Terminer le processus
        if self.process:
            try:
                self.process.terminate()
                # Attendre 5 secondes pour une terminaison propre
                self.process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                current_app.logger.warning(f"Terminaison forcée du processus pour la session {self.session_id}")
                try:
                    self.process.kill()
                    self.process.wait(timeout=2)
                except:
                    pass
            except Exception as e:
                current_app.logger.error(f"Erreur lors de l'arrêt du processus pour la session {self.session_id}: {e}")
        
        # Fermer les descripteurs de fichier
        for fd in [self.master_fd, self.slave_fd]:
            if fd:
                try:
                    os.close(fd)
                except:
                    pass
        
        current_app.logger.info(f"Session {self.session_id} arrêtée")
    
    def get_info(self):
        """Retourne les informations de la session"""
        return {
            'session_id': self.session_id,
            'user_id': self.user_id,
            'running': self.running,
            'created_at': self.created_at.isoformat(),
            'last_activity': self.last_activity.isoformat(),
            'commands_count': len(self.history),
            'process_pid': self.process.pid if self.process else None,
            'current_directory': self.current_directory
        }

# Routes API REST
@console_bp.route('/console/sessions', methods=['GET'])
def list_sessions():
    """Liste toutes les sessions actives"""
    try:
        sessions = []
        for session_id, session in terminal_sessions.items():
            sessions.append(session.get_info())

        current_app.logger.info(f"Liste des sessions demandée: {len(sessions)} sessions actives")

        return jsonify({
            'success': True,
            'sessions': sessions,
            'total': len(sessions)
        })
    except Exception as e:
        current_app.logger.error(f"Erreur lors de la liste des sessions: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@console_bp.route('/console/session/<session_id>', methods=['GET'])
def get_session_info(session_id):
    """Obtient les informations d'une session spécifique"""
    try:
        if session_id in terminal_sessions:
            session = terminal_sessions[session_id]
            return jsonify({
                'success': True,
                'session': session.get_info()
            })
        
        return jsonify({
            'success': False,
            'error': 'Session non trouvée'
        }), 404
    except Exception as e:
        current_app.logger.error(f"Erreur lors de la récupération de la session {session_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@console_bp.route('/console/session/<session_id>/history', methods=['GET'])
def get_session_history(session_id):
    """Retourne l'historique des commandes d'une session"""
    try:
        if session_id in terminal_sessions:
            session = terminal_sessions[session_id]
            limit = request.args.get('limit', 50, type=int)
            
            # Limiter le nombre de commandes retournées
            history = session.history[-limit:] if len(session.history) > limit else session.history
            
            return jsonify({
                'success': True,
                'session_id': session_id,
                'history': history,
                'total': len(session.history),
                'returned': len(history)
            })
        
        return jsonify({
            'success': False,
            'error': 'Session non trouvée'
        }), 404
    except Exception as e:
        current_app.logger.error(f"Erreur lors de la récupération de l'historique {session_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@console_bp.route('/console/execute', methods=['POST'])
def execute_command():
    """Exécute une commande directement (sans session persistante)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'error': 'Données JSON manquantes'}), 400
            
        command = data.get('command', '').strip()
        timeout = data.get('timeout', 30)
        # FIX: Utiliser un répertoire de travail sûr pour l'exécution directe
        working_directory = data.get('cwd')
        if not working_directory or not os.path.exists(working_directory):
            # Utiliser un répertoire sûr par défaut
            safe_dirs = [os.path.expanduser('~'), os.getcwd(), '/tmp', '/']
            for dir_path in safe_dirs:
                if os.path.exists(dir_path) and os.path.isdir(dir_path):
                    working_directory = dir_path
                    break
        
        if not command:
            return jsonify({'success': False, 'error': 'Commande manquante'}), 400

        current_app.logger.info(f"Exécution directe de la commande: {command} dans {working_directory}")

        # Exécuter la commande de manière sécurisée
        start_time = datetime.now()
        
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=timeout,
            cwd=working_directory
        )
        
        execution_time = (datetime.now() - start_time).total_seconds()

        current_app.logger.info(f"Commande exécutée en {execution_time:.2f}s - Code retour: {result.returncode}")

        return jsonify({
            'success': True,
            'command': command,
            'stdout': result.stdout,
            'stderr': result.stderr,
            'returncode': result.returncode,
            'execution_time': execution_time,
            'timestamp': start_time.isoformat(),
            'working_directory': working_directory
        })
        
    except subprocess.TimeoutExpired:
        current_app.logger.warning(f"Commande expirée après {timeout}s: {command}")
        return jsonify({
            'success': False,
            'error': f'Commande expirée après {timeout}s'
        }), 408
    except Exception as e:
        current_app.logger.error(f"Erreur lors de l'exécution de la commande: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@console_bp.route('/console/session/<session_id>/kill', methods=['POST'])
def kill_session(session_id):
    """Termine une session spécifique"""
    try:
        if session_id in terminal_sessions:
            session = terminal_sessions[session_id]
            session.stop()
            del terminal_sessions[session_id]

            current_app.logger.info(f"Session {session_id} terminée avec succès")

            return jsonify({
                'success': True,
                'message': f'Session {session_id} terminée',
                'session_id': session_id
            })
        
        return jsonify({
            'success': False,
            'error': 'Session non trouvée'
        }), 404
    except Exception as e:
        current_app.logger.error(f"Erreur lors de la terminaison de la session {session_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@console_bp.route('/console/cleanup', methods=['POST'])
def cleanup_sessions():
    """Nettoie manuellement les sessions inactives"""
    try:
        cleaned_count = cleanup_inactive_sessions()
        current_app.logger.info(f"Nettoyage manuel: {cleaned_count} sessions supprimées")

        return jsonify({
            'success': True,
            'message': f'{cleaned_count} sessions inactives nettoyées',
            'cleaned_count': cleaned_count,
            'active_sessions': len(terminal_sessions)
        })
    except Exception as e:
        current_app.logger.error(f"Erreur lors du nettoyage des sessions: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# Fonctions utilitaires
def cleanup_inactive_sessions():
    """Nettoie les sessions inactives (plus de 1 heure) ou avec processus mort"""
    current_time = datetime.now()
    inactive_sessions = []
    
    for session_id, session in list(terminal_sessions.items()):
        # Sessions inactives depuis plus d'1 heure
        inactive_duration = (current_time - session.last_activity).total_seconds()
        if inactive_duration > 3600:  # 1 heure
            inactive_sessions.append(session_id)
            current_app.logger.info(f"Session {session_id} marquée pour nettoyage (inactive depuis {inactive_duration:.0f}s)")
        # Sessions avec processus mort
        elif session.process and session.process.poll() is not None:
            inactive_sessions.append(session_id)
            current_app.logger.info(f"Session {session_id} marquée pour nettoyage (processus terminé)")
        # Sessions qui ne sont plus en cours d'exécution
        elif not session.running:
            inactive_sessions.append(session_id)
            current_app.logger.info(f"Session {session_id} marquée pour nettoyage (arrêtée)")

    # Supprimer les sessions inactives
    for session_id in inactive_sessions:
        if session_id in terminal_sessions:
            try:
                terminal_sessions[session_id].stop()
                del terminal_sessions[session_id]
            except Exception as e:
                current_app.logger.error(f"Erreur lors de la suppression de la session {session_id}: {e}")

    return len(inactive_sessions)

# WebSocket Events (à intégrer dans votre app principale)
def register_console_events(socketio):
    """Enregistre les événements WebSocket pour la console"""
    
    @socketio.on('join_console')
    def handle_join_console(data):
        """Rejoint une room de console"""
        session_id = data.get('session_id')
        if session_id:
            join_room(session_id)
            emit('console_joined', {
                'success': True,
                'session_id': session_id,
                'message': f'Rejoint la room {session_id}'
            })
            current_app.logger.debug(f"Client rejoint la room console {session_id}")

    @socketio.on('leave_console')
    def handle_leave_console(data):
        """Quitte une room de console"""
        session_id = data.get('session_id')
        if session_id:
            leave_room(session_id)
            emit('console_left', {
                'success': True,
                'session_id': session_id,
                'message': f'Quitté la room {session_id}'
            })
            current_app.logger.debug(f"Client a quitté la room console {session_id}")

    @socketio.on('start_terminal')
    def handle_start_terminal(data):
        """Démarre une nouvelle session de terminal"""
        session_id = data.get('session_id', str(uuid.uuid4()))
        user_id = data.get('user_id')

        current_app.logger.info(f"Demande de démarrage de terminal pour la session {session_id}")

        if session_id not in terminal_sessions:
            session = TerminalSession(session_id, user_id)
            if session.start():
                terminal_sessions[session_id] = session
                join_room(session_id)
                emit('terminal_started', {
                    'success': True,
                    'session_id': session_id,
                    'message': f'Session {session_id} démarrée avec succès',
                    'session_info': session.get_info()
                })
                current_app.logger.info(f"Terminal démarré avec succès pour la session {session_id}")
            else:
                emit('terminal_error', {
                    'success': False,
                    'session_id': session_id,
                    'error': 'Impossible de démarrer la session'
                })
                current_app.logger.error(f"Échec du démarrage du terminal pour la session {session_id}")
        else:
            # Rejoindre une session existante
            join_room(session_id)
            emit('terminal_reconnected', {
                'success': True,
                'session_id': session_id,
                'message': 'Reconnexion à la session existante',
                'session_info': terminal_sessions[session_id].get_info()
            })
            current_app.logger.info(f"Reconnexion à la session existante {session_id}")

    @socketio.on('terminal_input')
    def handle_terminal_input(data):
        """Traite l'entrée utilisateur"""
        session_id = data.get('session_id')
        command = data.get('command', '')
        
        if session_id in terminal_sessions:
            session = terminal_sessions[session_id]
            session.write_input(command)
        else:
            emit('terminal_error', {
                'success': False,
                'session_id': session_id,
                'error': 'Session non trouvée'
            })
            current_app.logger.warning(f"Tentative d'entrée sur une session inexistante: {session_id}")

    @socketio.on('terminal_resize')
    def handle_terminal_resize(data):
        """Redimensionne le terminal"""
        session_id = data.get('session_id')
        rows = data.get('rows', 24)
        cols = data.get('cols', 80)
        
        if session_id in terminal_sessions:
            session = terminal_sessions[session_id]
            session.resize(rows, cols)
            current_app.logger.debug(f"Terminal {session_id} redimensionné: {rows}x{cols}")

    @socketio.on('disconnect')
    def handle_disconnect():
        """Gère la déconnexion des clients"""
        current_app.logger.debug("Client déconnecté")
        # Les sessions restent actives même après déconnexion
        # Elles seront nettoyées par la tâche de nettoyage automatique

# Tâche de nettoyage automatique
def start_cleanup_task():
    """Démarre la tâche de nettoyage automatique des sessions"""
    def cleanup_task():
        while True:
            try:
                time.sleep(300)  # Nettoyer toutes les 5 minutes
                cleaned = cleanup_inactive_sessions()
                if cleaned > 0:
                    current_app.logger.info(f"Nettoyage automatique: {cleaned} sessions supprimées")
            except Exception as e:
                current_app.logger.error(f"Erreur dans la tâche de nettoyage: {e}")

    cleanup_thread = threading.Thread(target=cleanup_task, daemon=True)
    cleanup_thread.start()
    current_app.logger.info("Tâche de nettoyage automatique démarrée")
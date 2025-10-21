# backend/api/logs_routes.py
from flask import Blueprint, jsonify, request
import os
import re
from datetime import datetime

logs_bp = Blueprint("logs", __name__)

# Dossier des fichiers logs - CORRIGÉ selon l'architecture
LOG_DIR = os.path.join(os.path.dirname(__file__), "..", "logs")

# Regex pour parser les lignes de log - AMÉLIORÉE
LOG_PATTERN = re.compile(r"\[(.*?)\]\s+(\w+)\s+in\s+(\w+):\s+(.*)")

def parse_logs(filepath, max_lines=200):
    """Lit et parse un fichier log en JSON"""
    entries = []
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                lines = f.readlines()[-max_lines:]
                for i, line in enumerate(lines):
                    line = line.strip()
                    if line:  # Ignorer les lignes vides
                        match = LOG_PATTERN.match(line)
                        if match:
                            timestamp, level, module, message = match.groups()
                            entries.append({
                                "id": i + 1,
                                "timestamp": timestamp,
                                "level": level,
                                "module": module,
                                "message": message,
                                "raw_line": line
                            })
                        else:
                            # Si la ligne ne match pas le pattern, on la garde quand même
                            entries.append({
                                "id": i + 1,
                                "timestamp": "Unknown",
                                "level": "INFO",
                                "module": "system",
                                "message": line,
                                "raw_line": line
                            })
        except Exception as e:
            return {"error": f"Erreur lors de la lecture du fichier: {str(e)}"}
    else:
        return {"error": f"Fichier non trouvé: {filepath}"}
    
    return entries


@logs_bp.route("/logs/system", methods=["GET"])
def get_system_logs():
    """Retourne app.log et error.log combinés pour l'interface système"""
    try:
        # Paramètres optionnels
        max_lines = int(request.args.get('limit', 200))
        
        # Chemins des fichiers
        app_log_path = os.path.join(LOG_DIR, "app.log")
        error_log_path = os.path.join(LOG_DIR, "error.log")
        
        # Parser les logs
        app_logs = parse_logs(app_log_path, max_lines)
        error_logs = parse_logs(error_log_path, max_lines)
        
        # Vérifier s'il y a des erreurs
        if isinstance(app_logs, dict) and "error" in app_logs:
            app_logs = []
        if isinstance(error_logs, dict) and "error" in error_logs:
            error_logs = []
        
        # Combiner et trier par timestamp (les plus récents en premier)
        all_logs = app_logs + error_logs
        all_logs.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
        
        return jsonify({
            "success": True,
            "data": {
                "logs": all_logs,
                "total_count": len(all_logs),
                "app_logs_count": len(app_logs),
                "error_logs_count": len(error_logs),
                "timestamp": datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Erreur serveur: {str(e)}"
        }), 500


@logs_bp.route("/logs/ansible", methods=["GET"])
def get_ansible_logs():
    """Retourne ansible.log pour l'interface Ansible"""
    try:
        # Paramètres optionnels
        max_lines = int(request.args.get('limit', 200))
        
        # Chemin du fichier
        ansible_log_path = os.path.join(LOG_DIR, "ansible.log")
        
        # Parser les logs
        ansible_logs = parse_logs(ansible_log_path, max_lines)
        
        # Vérifier s'il y a des erreurs
        if isinstance(ansible_logs, dict) and "error" in ansible_logs:
            return jsonify({
                "success": False,
                "error": ansible_logs["error"]
            }), 404
        
        # Trier par timestamp (les plus récents en premier)
        ansible_logs.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
        
        return jsonify({
            "success": True,
            "data": {
                "logs": ansible_logs,
                "total_count": len(ansible_logs),
                "timestamp": datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Erreur serveur: {str(e)}"
        }), 500


@logs_bp.route("/logs/files", methods=["GET"])
def get_log_files_info():
    """Retourne des informations sur les fichiers de logs disponibles"""
    try:
        files_info = []
        log_files = ["app.log", "error.log", "ansible.log"]
        
        for filename in log_files:
            filepath = os.path.join(LOG_DIR, filename)
            if os.path.exists(filepath):
                stat = os.stat(filepath)
                files_info.append({
                    "name": filename,
                    "size": stat.st_size,
                    "size_mb": round(stat.st_size / (1024 * 1024), 2),
                    "last_modified": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                    "exists": True
                })
            else:
                files_info.append({
                    "name": filename,
                    "exists": False
                })
        
        return jsonify({
            "success": True,
            "data": {
                "files": files_info,
                "log_directory": LOG_DIR
            }
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Erreur serveur: {str(e)}"
        }), 500


# Route pour débugger et tester
@logs_bp.route("/logs/debug", methods=["GET"])
def debug_logs():
    """Route de debug pour vérifier les chemins et fichiers"""
    try:
        debug_info = {
            "log_directory": LOG_DIR,
            "log_directory_exists": os.path.exists(LOG_DIR),
            "current_dir": os.path.dirname(__file__),
            "files_in_log_dir": []
        }
        
        if os.path.exists(LOG_DIR):
            debug_info["files_in_log_dir"] = os.listdir(LOG_DIR)
        
        return jsonify({
            "success": True,
            "debug": debug_info
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Erreur serveur: {str(e)}"
        }), 500
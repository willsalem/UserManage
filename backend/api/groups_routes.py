from flask import Blueprint, request, jsonify, session, current_app
import subprocess
import os
import traceback
import json

groups_bp = Blueprint('groups', __name__)

def run_script(script_name, args=None, use_sudo=False):
    """Fonction utilitaire pour exécuter les scripts shell"""
    try:
        script_path = os.path.join('scripts/groups', script_name)
        
        # S'assurer que le script est exécutable
        if os.path.exists(script_path):
            os.chmod(script_path, 0o755)
        else:
            return {"success": False, "error": f"Script {script_path} non trouvé"}
        
        # Construire la commande - EXÉCUTION DIRECTE sans 'bash'
        if use_sudo:
            cmd = ['sudo', script_path]  # Pas de 'bash' ici
        else:
            cmd = [script_path]
            
        if args:
            cmd.extend(args)
        
        print(f"DEBUG: Executing command: {cmd}")  # Debug
        
        result = subprocess.run(
            cmd, 
            capture_output=True, 
            text=True, 
            check=True,
            timeout=30  # Timeout de sécurité
        )
        
        print(f"DEBUG: Command successful, output: {result.stdout}")  # Debug
        return {"success": True, "output": result.stdout}
        
    except subprocess.CalledProcessError as e:
        print(f"DEBUG: Command failed with return code {e.returncode}")
        print(f"DEBUG: STDERR: {e.stderr}")
        print(f"DEBUG: STDOUT: {e.stdout}")
        return {"success": False, "error": e.stderr or e.stdout or f"Command failed with code {e.returncode}"}
        
    except subprocess.TimeoutExpired:
        return {"success": False, "error": "Script execution timed out"}
        
    except Exception as e:
        print(f"DEBUG: Unexpected error: {str(e)}")
        return {"success": False, "error": str(e)}

@groups_bp.route('/groups', methods=['GET'])
def list_groups():
    current_app.logger.info("Requête reçue : Liste des groupes")
    try:
        with open('/etc/group', 'r') as f:
            groups = [line.split(':')[0] for line in f]
        current_app.logger.info(f"Liste des groupes récupérée avec succès : {len(groups)} groupes trouvés")
        return jsonify({"groups": groups}), 200
    except Exception as e:
        current_app.logger.exception(f"Erreur dans list_groups : {str(e)}")
        return jsonify({"error": str(e)}), 500

@groups_bp.route('/groups', methods=['POST'])
def create_group():
    """Crée un nouveau groupe"""
    current_app.logger.info("Requête reçue : Création d'un groupe")
    try:
        data = request.get_json()
        group_name = data.get("group_name")
        gid = data.get("gid", "")  # Optionnel
        
        current_app.logger.info(f"Tentative de création du groupe : {group_name} (GID: {gid or 'auto'})")
        
        if not group_name:
            current_app.logger.warning("Échec création groupe : nom du groupe manquant")
            return jsonify({"error": "Nom du groupe requis"}), 400
        
        args = [group_name]
        if gid:
            args.extend(["--gid", str(gid)])
        
        result = run_script('ajout_group.sh', args, use_sudo=True)
        
        if result["success"]:
            current_app.logger.info(f"Groupe créé avec succès : {group_name}")
            return jsonify({
                "message": "Groupe créé avec succès",
                "group_name": group_name,
                "gid": gid or "auto"
            }), 201
        else:
            current_app.logger.error(f"Échec création du groupe {group_name} : {result['error']}")
            return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Erreur dans create_group : {str(e)}")
        return jsonify({"error": f"Erreur interne: {str(e)}"}), 500

@groups_bp.route('/groups/<group_name>', methods=['PUT'])
def modify_group(group_name):
    """Modifie un groupe existant (renommage ou GID)"""
    current_app.logger.info(f"Requête reçue : Modification du groupe {group_name}")
    try:
        data = request.get_json()
        new_name = data.get("new_name")
        new_gid = data.get("new_gid")
        
        current_app.logger.info(f"Modifications demandées pour {group_name} : nouveau nom={new_name}, nouveau GID={new_gid}")
        
        if not new_name and not new_gid:
            current_app.logger.warning(f"Échec modification groupe {group_name} : aucune modification spécifiée")
            return jsonify({"error": "Aucune modification spécifiée"}), 400
        
        args = [group_name]
        if new_name:
            args.extend(["--new-name", new_name])
        if new_gid:
            args.extend(["--gid", str(new_gid)])
        
        result = run_script('alter_group.sh', args, use_sudo=True)
        
        if result["success"]:
            current_app.logger.info(f"Groupe {group_name} modifié avec succès")
            return jsonify({
                "message": "Groupe modifié avec succès",
                "original_name": group_name,
                "modifications": data
            }), 200
        else:
            current_app.logger.error(f"Échec modification du groupe {group_name} : {result['error']}")
            return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Erreur dans modify_group pour {group_name} : {str(e)}")
        return jsonify({"error": str(e)}), 500

@groups_bp.route('/groups/<group_name>', methods=['DELETE'])
def delete_group(group_name):
    """Supprime un groupe"""
    current_app.logger.info(f"Requête reçue : Suppression du groupe {group_name}")
    try:
        data = request.get_json() or {}
        force = data.get("force", False)
        
        current_app.logger.info(f"Suppression du groupe {group_name} (force: {force})")
        
        args = [group_name]
        if force:
            args.append("--force")
        
        result = run_script('delete_group.sh', args, use_sudo=True)
        
        if result["success"]:
            current_app.logger.info(f"Groupe {group_name} supprimé avec succès")
            # Tenter de parser la réponse JSON du script
            try:
                script_response = json.loads(result["output"])
                return jsonify({
                    "message": script_response.get("message", "Groupe supprimé avec succès"),
                    "group_name": group_name,
                    "status": script_response.get("status", "success")
                }), 200
            except json.JSONDecodeError:
                # Fallback si le script ne retourne pas du JSON valide
                return jsonify({
                    "message": "Groupe supprimé avec succès",
                    "group_name": group_name
                }), 200
        else:
            current_app.logger.error(f"Échec suppression du groupe {group_name} : {result['error']}")
            # Tenter de parser l'erreur JSON
            try:
                error_response = json.loads(result["error"])
                return jsonify({"error": error_response.get("error", result["error"])}), 400
            except json.JSONDecodeError:
                return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Erreur dans delete_group pour {group_name} : {str(e)}")
        return jsonify({"error": str(e)}), 500

@groups_bp.route('/groups/<group_name>/members', methods=['GET'])
def list_group_members(group_name):
    """Liste les membres d'un groupe"""
    current_app.logger.info(f"Requête reçue : Liste des membres du groupe {group_name}")
    
    result = run_script('group_members.sh', [group_name])
    
    if result["success"]:
        current_app.logger.info(f"Membres du groupe {group_name} récupérés avec succès")
        try:
            members = json.loads(result["output"])
            return jsonify({
                "group_name": group_name,
                "members": members
            }), 200
        except json.JSONDecodeError:
            current_app.logger.error(f"Erreur de parsing JSON pour les membres du groupe {group_name}")
            return jsonify({"error": "Erreur de formatage"}), 500
    else:
        current_app.logger.error(f"Échec récupération des membres du groupe {group_name} : {result['error']}")
        return jsonify({"error": result["error"]}), 500

@groups_bp.route('/users/<username>/groups', methods=['POST'])
def add_user_to_groups(username):
    """Ajoute un utilisateur à un ou plusieurs groupes"""
    current_app.logger.info(f"Requête reçue : Ajout de l'utilisateur {username} à des groupes")
    try:
        data = request.get_json()
        
        if not data:
            current_app.logger.warning(f"Échec ajout utilisateur {username} : données JSON manquantes")
            return jsonify({"error": "Données JSON requises"}), 400
            
        groups = data.get("groups", [])
        current_app.logger.info(f"Groupes demandés pour {username} : {groups}")
        
        if not groups or not isinstance(groups, list):
            current_app.logger.warning(f"Échec ajout utilisateur {username} : liste de groupes invalide")
            return jsonify({"error": "Liste de groupes requise"}), 400
        
        if not username.strip():
            current_app.logger.warning("Échec ajout utilisateur : nom d'utilisateur vide")
            return jsonify({"error": "Nom d'utilisateur requis"}), 400
        
        # Validation et nettoyage des noms de groupes
        valid_groups = []
        for g in groups:
            if isinstance(g, str) and g.strip():
                valid_groups.append(g.strip())
        
        if not valid_groups:
            current_app.logger.warning(f"Échec ajout utilisateur {username} : aucun groupe valide")
            return jsonify({"error": "Au moins un nom de groupe valide requis"}), 400
        
        current_app.logger.info(f"Groupes validés pour {username} : {valid_groups}")
        
        # Debug : afficher les arguments qui vont être passés
        print(f"DEBUG: Utilisateur: '{username}'")
        print(f"DEBUG: Groupes à traiter: {valid_groups}")
        
        # Préparation des arguments pour le script
        args = [username.strip()] + valid_groups
        print(f"DEBUG: Arguments pour le script: {args}")
        
        result = run_script('group_add_user.sh', args, use_sudo=True)
        
        print(f"DEBUG: Retour du script - success: {result['success']}")
        print(f"DEBUG: Sortie du script: {result.get('output', '')}")
        print(f"DEBUG: Erreur du script: {result.get('error', '')}")
        
        if result["success"]:
            current_app.logger.info(f"Script d'ajout exécuté avec succès pour {username}")
            try:
                script_response = json.loads(result["output"])
                
                # Détermination du code de statut HTTP
                if script_response.get("overall_success", False):
                    status_code = 200
                    message = f"Utilisateur {username} traité pour {len(valid_groups)} groupe(s)"
                    current_app.logger.info(f"Ajout complet réussi : {username} ajouté à tous les groupes")
                else:
                    status_code = 207  # Multi-Status
                    message = f"Traitement partiel pour l'utilisateur {username}"
                    current_app.logger.warning(f"Ajout partiel : {username} ajouté seulement à certains groupes")
                
                return jsonify({
                    "message": message,
                    "user": username,
                    "requested_groups": valid_groups,
                    "results": script_response.get("results", []),
                    "summary": script_response.get("summary", {}),
                    "overall_success": script_response.get("overall_success", False)
                }), status_code
                
            except json.JSONDecodeError as e:
                current_app.logger.error(f"Erreur de parsing JSON pour l'ajout de {username} : {e}")
                print(f"DEBUG: Erreur de parsing JSON: {e}")
                print(f"DEBUG: Sortie brute: {result['output']}")
                return jsonify({
                    "error": "Erreur de parsing de la réponse du script",
                    "raw_output": result["output"]
                }), 500
        else:
            current_app.logger.error(f"Échec du script d'ajout pour {username} : {result['error']}")
            return jsonify({
                "error": f"Erreur du script: {result['error']}",
                "raw_output": result.get("output", "")
            }), 500
            
    except Exception as e:
        current_app.logger.exception(f"Erreur dans add_user_to_groups pour {username} : {str(e)}")
        print(f"Erreur dans add_user_to_groups: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Erreur interne: {str(e)}"}), 500

@groups_bp.route('/groups/<group_name>/members/<username>', methods=['DELETE'])
def remove_group_member(group_name, username):
    """Retire un utilisateur d'un groupe"""
    current_app.logger.info(f"Requête reçue : Retrait de l'utilisateur {username} du groupe {group_name}")
    try:
        # Validation basique des paramètres
        if not group_name.strip() or not username.strip():
            current_app.logger.warning(f"Échec retrait : paramètres vides (groupe: '{group_name}', utilisateur: '{username}')")
            return jsonify({"error": "Le nom du groupe et le nom d'utilisateur ne peuvent pas être vides"}), 400
        
        result = run_script('group_remove_user.sh', [group_name, username], use_sudo=True)
        
        if result["success"]:
            current_app.logger.info(f"Script de retrait exécuté avec succès pour {username} du groupe {group_name}")
            # Tenter de parser la réponse JSON du script
            try:
                script_response = json.loads(result["output"])
                
                # Si l'utilisateur n'était pas membre du groupe
                if script_response.get("status") == "not_member":
                    current_app.logger.info(f"L'utilisateur {username} n'était pas membre du groupe {group_name}")
                    return jsonify({
                        "message": script_response.get("warning"),
                        "group": group_name,
                        "user": username,
                        "status": "not_member"
                    }), 200
                
                # Succès normal
                current_app.logger.info(f"Utilisateur {username} retiré du groupe {group_name} avec succès")
                return jsonify({
                    "message": f"Utilisateur {username} retiré du groupe {group_name} avec succès",
                    "group": group_name,
                    "user": username,
                    "status": "removed"
                }), 200
                
            except json.JSONDecodeError:
                current_app.logger.warning(f"Réponse non-JSON du script de retrait, mais succès pour {username}/{group_name}")
                # Fallback si le script ne retourne pas du JSON valide
                return jsonify({
                    "message": f"Utilisateur {username} retiré du groupe {group_name}",
                    "group": group_name,
                    "user": username
                }), 200
        else:
            current_app.logger.error(f"Échec du script de retrait pour {username} du groupe {group_name} : {result['error']}")
            # Tenter de parser l'erreur JSON
            try:
                error_response = json.loads(result["error"])
                error_message = error_response.get("error", result["error"])
                
                # Déterminer le code de statut HTTP approprié
                if "n'existe pas" in error_message:
                    status_code = 404
                elif "groupe primaire" in error_message:
                    status_code = 409  # Conflict
                elif "pas membre" in error_message:
                    status_code = 404
                else:
                    status_code = 500
                    
                return jsonify({"error": error_message}), status_code
                
            except json.JSONDecodeError:
                return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Erreur dans remove_group_member pour {username}/{group_name} : {str(e)}")
        print(f"Erreur dans remove_group_member: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({"error": f"Erreur interne: {str(e)}"}), 500
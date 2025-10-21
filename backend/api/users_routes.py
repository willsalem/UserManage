from flask import Blueprint, request, jsonify, session, current_app
import subprocess
import os

users_bp = Blueprint('users', __name__)

def run_script(script_name, args=None, use_sudo=False):
    """Fonction utilitaire pour exécuter les scripts shell"""
    try:
        script_path = os.path.join('scripts/users', script_name)
        
        cmd = ['bash', script_path]
        if use_sudo:
            cmd.insert(0, 'sudo')
            
        if args:
            cmd.extend(args)
        
        current_app.logger.debug(f"Exécution de la commande : {cmd}")
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            check=True,
            timeout=30
        )
        
        current_app.logger.info(f"Commande {script_name} exécutée avec succès")
        return {"success": True, "output": result.stdout}
        
    except subprocess.CalledProcessError as e:
        current_app.logger.error(f"Erreur exécution {script_name} : {e.stderr or e.stdout}")
        return {"success": False, "error": e.stderr or e.stdout or f"Code retour {e.returncode}"}
        
    except subprocess.TimeoutExpired:
        current_app.logger.error(f"Timeout lors de l'exécution de {script_name}")
        return {"success": False, "error": "Script execution timed out"}
        
    except Exception as e:
        current_app.logger.exception(f"Erreur inattendue dans run_script : {str(e)}")
        return {"success": False, "error": str(e)}


@users_bp.route('/users', methods=['GET'])
def list_users():
    """Liste les utilisateurs du système"""
    current_app.logger.info("Requête reçue : Liste des utilisateurs")
    
    try:
        result = run_script('lister_user.sh')
        current_app.logger.debug(f"Résultat brut du script : {result}")

        if result["success"]:
            # Transformer le TSV en structure JSON
            lines = result["output"].strip().split('\n')
            headers = lines[0].split('\t')
            current_app.logger.debug(f"Entêtes détectées : {headers}")
            
            users_list = []
            for line in lines[1:]:  # Skip header line
                if not line.strip():  # Skip empty lines
                    current_app.logger.warning("Ligne vide détectée dans la sortie du script, ignorée")
                    continue
                    
                values = line.split('\t')
                user = {
                    "username": values[0],
                    "fullName": values[1],
                    "shell": values[2],
                    "homeDirectory": values[3],
                    "primaryGroup": values[4],
                    "secondaryGroups": values[5].split() if values[5] else [],
                    "status": values[6],
                    "lastLogin": values[7] if len(values) > 7 else "Never",
                    "role": "Admin" if "sudo" in (values[5].split() if values[5] else []) else "User"
                }
                users_list.append(user)
                current_app.logger.debug(f"Utilisateur ajouté à la liste : {user}")
            
            # Filtrer les utilisateurs système si nécessaire
            system_users = {'root', 'daemon', 'bin', 'sys', 'sync', 'games', 'man', 'lp', 'mail', 
                        'news', 'uucp', 'proxy', 'www-data', 'backup', 'list', 'irc', 'gnats', 
                        'nobody', '_apt', 'systemd-network', 'systemd-resolve', 'messagebus', 'syslog'}
            
            before_filter_count = len(users_list)
            users_list = [user for user in users_list if user["username"] not in system_users]
            after_filter_count = len(users_list)
            
            current_app.logger.info(f"Nombre d'utilisateurs avant filtrage : {before_filter_count}, après filtrage : {after_filter_count}")
            
            response = {
                "success": True,
                "users": users_list,
                "total": len(users_list),
                "activeUsers": sum(1 for user in users_list if user["status"] == "Actif"),
                "admins": sum(1 for user in users_list if user["role"] == "Admin")
            }
            
            current_app.logger.info(f"Réponse générée avec succès : {response['total']} utilisateurs")
            return jsonify(response), 200
        
        else:
            current_app.logger.error(f"Échec d'exécution du script : {result['error']}")
            return jsonify({
                "success": False,
                "error": result["error"]
            }), 500
    
    except Exception as e:
        current_app.logger.exception(f"Exception dans list_users : {str(e)}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


@users_bp.route('/users', methods=['POST'])
def add_user():
    current_app.logger.info("Requête reçue : Ajout utilisateur")
    try:
        data = request.get_json()
        if not data:
            current_app.logger.warning("Aucune donnée JSON fournie pour add_user")
            return jsonify({"error": "No JSON data provided"}), 400
        
        username = data.get("username")
        if not username:
            current_app.logger.warning("Paramètre username manquant dans add_user")
            return jsonify({"error": "Username required"}), 400

        current_app.logger.debug(f"Données reçues pour ajout : {data}")

        # Paramètres optionnels
        password = data.get("password", "")
        groupe_principal = data.get("primary_group", "users")
        gecos = data.get("full_name", username)
        home_dir = data.get("home_directory", f"/home/{username}")
        shell = data.get("shell", "/bin/bash")
        expire_date = data.get("expire_date", "")
        groupes_secondaires = data.get("secondary_groups", "")
        
        if isinstance(groupes_secondaires, list):
            groupes_secondaires = " ".join(groupes_secondaires)
        
        args = [
            username, password, groupe_principal, gecos,
            home_dir, shell, expire_date, groupes_secondaires
        ]
        while args and args[-1] == "":
            args.pop()
        
        result = run_script('ajout_user.sh', args)
        
        if result["success"]:
            current_app.logger.info(f"Utilisateur {username} créé avec succès")
            return jsonify({
                "message": "User added successfully",
                "username": username,
                "primary_group": groupe_principal,
                "home_directory": home_dir,
                "shell": shell,
                "output": result["output"]
            }), 201
        else:
            current_app.logger.error(f"Échec de création utilisateur {username} : {result['error']}")
            return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Exception dans add_user : {str(e)}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


@users_bp.route('/users/<username>', methods=['DELETE'])
def delete_user(username):
    current_app.logger.info(f"Requête reçue : Suppression utilisateur {username}")
    try:
        if not username:
            return jsonify({"error": "Username required"}), 400
        
        data = request.get_json() or {}
        script_args = [username]
        
        if data.get('remove_home', False):
            script_args.append('--remove-home')
        if data.get('remove_group', False):
            script_args.append('--remove-group')
        if data.get('force', False):
            script_args.append('--force')

        result = run_script('delete_user.sh', script_args, use_sudo=True)

        if result["success"]:
            current_app.logger.info(f"Utilisateur {username} supprimé avec succès")
            return jsonify({"message": "User deleted successfully", "output": result["output"]}), 200
        else:
            current_app.logger.error(f"Échec suppression {username} : {result['error']}")
            return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Exception dans delete_user : {str(e)}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


@users_bp.route('/users/<username>', methods=['PUT'])
def modify_user(username):
    current_app.logger.info(f"Requête reçue : Modification utilisateur {username}")
    try:
        data = request.get_json()
        if not data:
            current_app.logger.warning(f"Aucune donnée de modification fournie pour {username}")
            return jsonify({"error": "No modification data provided"}), 400

        current_app.logger.debug(f"Données de modification pour {username} : {data}")
        args = [username]

        if "password" in data and data["password"]:
            args.extend(["--password", data["password"]])
        if "full_name" in data and data["full_name"]:
            args.extend(["--gecos", data["full_name"]])
        if "home_directory" in data and data["home_directory"]:
            args.extend(["--home", data["home_directory"]])
        if "shell" in data and data["shell"]:
            args.extend(["--shell", data["shell"]])
        if "expire_date" in data:
            expire_date = data["expire_date"] or "none"
            args.extend(["--expire", expire_date])
        if "primary_group" in data and data["primary_group"]:
            args.extend(["--primary-group", data["primary_group"]])
        if "secondary_groups" in data:
            secondary_groups = data["secondary_groups"]
            if isinstance(secondary_groups, list):
                secondary_groups = ",".join(secondary_groups)
            args.extend(["--secondary-groups", secondary_groups])

        if len(args) == 1:
            return jsonify({"error": "No modifications specified"}), 400
        
        result = run_script('alter_user.sh', args, use_sudo=True)
        
        if result["success"]:
            current_app.logger.info(f"Utilisateur {username} modifié avec succès")
            return jsonify({
                "message": "User modified successfully", 
                "username": username, 
                "modifications": data, 
                "output": result["output"]
            }), 200
        else:
            current_app.logger.error(f"Échec modification {username} : {result['error']}")
            return jsonify({"error": result["error"]}), 500
            
    except Exception as e:
        current_app.logger.exception(f"Exception dans modify_user : {str(e)}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


@users_bp.route('/users/<username>/info', methods=['GET'])
def get_user_info(username):
    current_app.logger.info(f"Requête reçue : Infos utilisateur {username}")
    try:
        import pwd
        user_info = pwd.getpwnam(username)
        return jsonify({
            "username": user_info.pw_name,
            "uid": user_info.pw_uid,
            "gid": user_info.pw_gid,
            "home": user_info.pw_dir,
            "shell": user_info.pw_shell
        }), 200
    except KeyError:
        current_app.logger.warning(f"Utilisateur {username} introuvable")
        return jsonify({"error": "User not found"}), 404
    except Exception as e:
        current_app.logger.exception(f"Erreur dans get_user_info : {str(e)}")
        return jsonify({"error": str(e)}), 500





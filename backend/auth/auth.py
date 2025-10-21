from flask import Blueprint, request, jsonify, current_app
import pam
import pwd
import grp

auth_bp = Blueprint('auth', __name__)

def is_admin_user(username):
    """Vérifie si l'utilisateur est administrateur (groupe sudo/wheel)"""
    try:
        admin_groups = ['sudo', 'wheel', 'admin']
        user_groups = [g.gr_name for g in grp.getgrall() if username in g.gr_mem]

        # Groupe primaire
        user_info = pwd.getpwnam(username)
        primary_group = grp.getgrgid(user_info.pw_gid).gr_name
        user_groups.append(primary_group)

        return any(group in admin_groups for group in user_groups)
    except Exception as e:
        current_app.logger.error(f"Erreur lors de la vérification admin pour {username}: {e}")
        return False


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        current_app.logger.warning("Tentative de login sans username ou password")
        return jsonify({"success": False, "message": "Username and password required"}), 400

    try:
        p = pam.pam()
        if p.authenticate(username, password):
            if is_admin_user(username):
                user_info = pwd.getpwnam(username)
                current_app.logger.info(f"Connexion réussie pour l’utilisateur admin {username}")
                return jsonify({
                    "success": True,
                    "message": "Login successful",
                    "user": {
                        "username": username,
                        "uid": user_info.pw_uid,
                        "home": user_info.pw_dir,
                        "is_admin": True
                    }
                }), 200
            else:
                current_app.logger.warning(f"Connexion refusée pour {username} (non-admin)")
                return jsonify({"success": False, "message": "Admin privileges required"}), 403
        else:
            current_app.logger.warning(f"Échec de connexion pour {username} (mauvais mot de passe)")
            return jsonify({"success": False, "message": "Invalid credentials"}), 401
    except Exception as e:
        current_app.logger.error(f"Erreur d’authentification pour {username}: {e}")
        return jsonify({"success": False, "message": f"Authentication error: {str(e)}"}), 500


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Déconnexion utilisateur"""
    current_app.logger.info("Utilisateur déconnecté")
    return jsonify({"message": "Logout successful"}), 200


@auth_bp.route('/verify', methods=['GET'])
def verify_token():
    """Vérification du token (placeholder pour JWT futur)"""
    current_app.logger.debug("Vérification du token appelée")
    return jsonify({"message": "Token valid"}), 200

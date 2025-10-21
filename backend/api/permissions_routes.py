from flask import Blueprint, request, jsonify, session
from services.local_permissions import LocalPermissionManager
from services.rbac_system import RBACManager, Permission, require_permission, rbac_manager
import logging



rbac_bp = Blueprint('rbac', __name__)
permissions_bp = Blueprint('permissions', __name__)
logger = logging.getLogger(__name__)



# Instances des gestionnaires
permission_manager = LocalPermissionManager()
# Utiliser l'instance globale au lieu d'en créer une nouvelle
# rbac_manager = RBACManager()  <- SUPPRIMER cette ligne


def get_current_user():
    """Récupère l'utilisateur actuel depuis la session ou l'en-tête"""
    # Essaie d'abord la session
    user_from_session = session.get('username')
    if user_from_session:
        return user_from_session
    
    # Fallback : utilise un en-tête personnalisé pour les tests
    user_from_header = request.headers.get('X-Test-User')
    if user_from_header:
        logger.info(f"Utilisateur de test détecté: {user_from_header}")
        return user_from_header
    
    # Fallback pour le développement : utilisateur par défaut
    if request.headers.get('X-Dev-Mode') == 'true':
        default_user = 'admin'
        logger.warning(f"Mode développement - utilisateur par défaut: {default_user}")
        return default_user
    
    return None



def check_permission(permission: Permission):
    """Vérifie si l'utilisateur actuel a la permission"""
    current_user = get_current_user()
    if not current_user:
        logger.warning("Aucun utilisateur trouvé dans la session ou les en-têtes")
        return False
    
    logger.info(f"Vérification permission {permission.value} pour l'utilisateur {current_user}")
    has_perm = rbac_manager.user_has_permission(current_user, permission)
    
    if not has_perm:
        logger.warning(f"Permission {permission.value} refusée pour {current_user}")
        user_roles = rbac_manager.get_user_roles(current_user)
        user_permissions = [p.value for p in rbac_manager.get_user_permissions(current_user)]
        logger.info(f"Rôles utilisateur: {user_roles}, Permissions: {user_permissions}")
    
    return has_perm



# Route pour initialiser un utilisateur de test
@rbac_bp.route('/rbac/init-test-user', methods=['POST'])
def init_test_user():
    """Initialise un utilisateur de test avec des rôles (pour développement uniquement)"""
    try:
        data = request.get_json()
        username = data.get('username', 'admin')
        roles = data.get('roles', ['super_admin'])
        
        # Assigner les rôles
        for role in roles:
            if role in rbac_manager.roles:
                rbac_manager.assign_role_to_user(username, role)
        
        # Pour les tests, on peut aussi définir la session
        session['username'] = username
        
        return jsonify({
            "success": True,
            "message": f"Utilisateur test {username} initialisé avec les rôles: {roles}",
            "user_roles": rbac_manager.get_user_roles(username),
            "user_permissions": [p.value for p in rbac_manager.get_user_permissions(username)]
        }), 200
        
    except Exception as e:
        logger.error(f"Erreur initialisation utilisateur test: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



# Route pour vérifier l'état actuel de l'utilisateur
@rbac_bp.route('/rbac/current-user', methods=['GET'])
def get_current_user_info():
    """Récupère les informations de l'utilisateur actuel"""
    current_user = get_current_user()
    
    if not current_user:
        return jsonify({
            "success": False,
            "error": "Aucun utilisateur authentifié",
            "suggestions": [
                "Ajoutez l'en-tête 'X-Test-User: admin' à votre requête",
                "Ou ajoutez l'en-tête 'X-Dev-Mode: true' pour utiliser l'utilisateur par défaut",
                "Ou appelez d'abord /api/rbac/init-test-user"
            ]
        }), 401
    
    try:
        roles = rbac_manager.get_user_roles(current_user)
        permissions = [p.value for p in rbac_manager.get_user_permissions(current_user)]
        
        return jsonify({
            "success": True,
            "username": current_user,
            "roles": roles,
            "permissions": permissions,
            "session_active": 'username' in session
        }), 200
        
    except Exception as e:
        logger.error(f"Erreur récupération utilisateur actuel: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



# ========== Routes RBAC ==========


@rbac_bp.route('/rbac/roles', methods=['GET'])
def get_all_roles():
    """Liste tous les rôles disponibles"""
    if not check_permission(Permission.USER_READ):
        return jsonify({
            "error": "Permission denied", 
            "current_user": get_current_user(),
            "required_permission": Permission.USER_READ.value
        }), 403
    
    try:
        roles = rbac_manager.get_all_roles()
        return jsonify({
            "success": True,
            "roles": roles
        }), 200
    except Exception as e:
        logger.error(f"Erreur récupération rôles: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



@rbac_bp.route('/rbac/roles', methods=['POST'])
def create_role():
    """Crée un nouveau rôle personnalisé"""
    if not check_permission(Permission.ADMIN_PANEL):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.ADMIN_PANEL.value
        }), 403
    
    try:
        data = request.get_json()
        name = data['name']
        description = data['description']
        permissions = data['permissions']
        
        success = rbac_manager.create_custom_role(name, description, permissions)
        
        if success:
            return jsonify({
                "success": True,
                "message": f"Rôle '{name}' créé avec succès"
            }), 201
        else:
            return jsonify({
                "success": False,
                "error": "Erreur lors de la création du rôle"
            }), 400
            
    except Exception as e:
        logger.error(f"Erreur création rôle: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



@rbac_bp.route('/rbac/users/<username>/roles', methods=['POST'])
def assign_role(username):
    """Assigne un rôle à un utilisateur"""
    if not check_permission(Permission.USER_UPDATE):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.USER_UPDATE.value
        }), 403
    
    try:
        data = request.get_json()
        role_name = data['role']
        
        success = rbac_manager.assign_role_to_user(username, role_name)
        
        if success:
            return jsonify({
                "success": True,
                "message": f"Rôle '{role_name}' assigné à '{username}'"
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": "Erreur lors de l'assignation"
            }), 400
            
    except Exception as e:
        logger.error(f"Erreur assignation rôle: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



@rbac_bp.route('/rbac/users/<username>/roles/<role_name>', methods=['DELETE'])
def revoke_role(username, role_name):
    """Révoque un rôle d'un utilisateur"""
    if not check_permission(Permission.USER_UPDATE):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.USER_UPDATE.value
        }), 403
    
    try:
        success = rbac_manager.revoke_role_from_user(username, role_name)
        
        if success:
            return jsonify({
                "success": True,
                "message": f"Rôle '{role_name}' révoqué de '{username}'"
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": "Rôle non trouvé pour cet utilisateur"
            }), 404
            
    except Exception as e:
        logger.error(f"Erreur révocation rôle: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



@rbac_bp.route('/rbac/users/<username>', methods=['GET'])
def get_user_info(username):
    """Récupère les informations RBAC d'un utilisateur"""
    if not check_permission(Permission.USER_READ):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.USER_READ.value
        }), 403
    
    try:
        roles = rbac_manager.get_user_roles(username)
        permissions = [p.value for p in rbac_manager.get_user_permissions(username)]
        
        return jsonify({
            "success": True,
            "username": username,
            "roles": roles,
            "permissions": permissions
        }), 200
        
    except Exception as e:
        logger.error(f"Erreur récupération utilisateur: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500



# ========== Routes Permissions avec RBAC ==========


@permissions_bp.route('/permissions/file', methods=['POST'])
def set_file_permissions():
    """Modifie les permissions d'un fichier (avec vérification RBAC)"""
    if not check_permission(Permission.FILE_PERMISSIONS):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.FILE_PERMISSIONS.value
        }), 403
    
    try:
        data = request.get_json()
        path = data['path']
        mode = data['mode']
        owner = data.get('owner')
        group = data.get('group')
        
        logger.info(f"Setting file permissions: path={path}, mode={mode}, owner={owner}, group={group}")
        
        result = permission_manager.set_file_permissions(path, mode, owner, group)
        
        return jsonify({
            "success": True,
            "message": "File permissions updated successfully",
            "result": result
        }), 200
        
    except Exception as e:
        logger.error(f"Error setting file permissions: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500



@permissions_bp.route('/permissions/acl', methods=['POST'])
def set_acl_permissions():
    """Définit une permission ACL (avec vérification RBAC)"""
    if not check_permission(Permission.FILE_PERMISSIONS):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.FILE_PERMISSIONS.value
        }), 403
    
    try:
        data = request.get_json()
        path = data['path']
        entity = data['entity']  # Format: "user:alice" ou "group:developers"
        permissions = data['permissions']  # "rwx", "rw-", etc.
        
        logger.info(f"Setting ACL: path={path}, entity={entity}, permissions={permissions}")
        
        result = permission_manager.set_acl_permission(path, entity, permissions)
        
        return jsonify({
            "success": True,
            "message": "ACL permission set successfully",
            "result": result
        }), 200
        
    except Exception as e:
        logger.error(f"Error setting ACL permissions: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500



@permissions_bp.route('/permissions/sudo', methods=['POST'])
def manage_sudo_privileges():
    """Gère les privilèges sudo (avec vérification RBAC)"""
    if not check_permission(Permission.SUDO_GRANT):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.SUDO_GRANT.value
        }), 403
    
    try:
        data = request.get_json()
        username = data['username']
        command = data['command']
        action = data.get('action', 'grant')
        
        logger.info(f"Managing sudo privileges: user={username}, command={command}, action={action}")
        
        result = permission_manager.manage_sudo_privilege(username, command, action)
        
        return jsonify({
            "success": True,
            "message": "Sudo privileges managed successfully",
            "result": result
        }), 200
        
    except Exception as e:
        logger.error(f"Error managing sudo privileges: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500



# ========== Route pour suggestions de rôles ==========


@rbac_bp.route('/rbac/suggest-roles', methods=['POST'])
def suggest_user_roles():
    """Suggère des rôles basés sur le profil utilisateur"""
    if not check_permission(Permission.USER_READ):
        return jsonify({
            "error": "Permission denied",
            "current_user": get_current_user(),
            "required_permission": Permission.USER_READ.value
        }), 403
    
    try:
        data = request.get_json()
        user_type = data.get('user_type', 'standard')  # admin, developer, operator, standard
        department = data.get('department', '')
        responsibilities = data.get('responsibilities', [])
        
        suggestions = []
        
        # Logique de suggestion basée sur le profil
        if user_type == 'admin':
            suggestions.extend(['system_admin', 'user_manager'])
        elif user_type == 'developer':
            suggestions.extend(['file_manager', 'operator'])
        elif user_type == 'manager':
            suggestions.extend(['user_manager', 'operator'])
        else:
            suggestions.append('standard_user')
        
        # Ajouts basés sur les responsabilités
        if 'file_management' in responsibilities:
            suggestions.append('file_manager')
        if 'user_management' in responsibilities:
            suggestions.append('user_manager')
        if 'system_monitoring' in responsibilities:
            suggestions.append('operator')
        
        # Suppression des doublons
        suggestions = list(set(suggestions))
        
        # Récupération des détails des rôles suggérés
        suggested_roles = {}
        for role_name in suggestions:
            if role_name in rbac_manager.roles:
                suggested_roles[role_name] = rbac_manager.roles[role_name].to_dict()
        
        return jsonify({
            "success": True,
            "suggested_roles": suggested_roles,
            "reasoning": f"Basé sur le type '{user_type}' et les responsabilités: {responsibilities}"
        }), 200
        
    except Exception as e:
        logger.error(f"Erreur suggestions rôles: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500
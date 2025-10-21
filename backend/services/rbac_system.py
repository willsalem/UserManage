import json
import logging
from typing import Dict, List, Set
from dataclasses import dataclass, asdict
from enum import Enum
from flask import session, jsonify
from functools import wraps
import subprocess
import tempfile
import os


logger = logging.getLogger(__name__)


class Permission(Enum):
    """Énumération des permissions disponibles"""
    # Permissions système
    USER_CREATE = "user:create"
    USER_READ = "user:read"
    USER_UPDATE = "user:update"
    USER_DELETE = "user:delete"
    
    # Permissions groupes
    GROUP_CREATE = "group:create"
    GROUP_READ = "group:read"
    GROUP_UPDATE = "group:update"
    GROUP_DELETE = "group:delete"
    
    # Permissions fichiers
    FILE_READ = "file:read"
    FILE_WRITE = "file:write"
    FILE_EXECUTE = "file:execute"
    FILE_PERMISSIONS = "file:permissions"
    
    # Permissions sudo
    SUDO_GRANT = "sudo:grant"
    SUDO_REVOKE = "sudo:revoke"
    
    # Permissions système
    SYSTEM_REBOOT = "system:reboot"
    SYSTEM_SERVICES = "system:services"
    SYSTEM_PACKAGES = "system:packages"
    
    # Permissions application
    ADMIN_PANEL = "app:admin"
    LOGS_VIEW = "app:logs"


@dataclass
class Role:
    """Classe représentant un rôle"""
    name: str
    description: str
    permissions: Set[Permission]
    is_system_role: bool = False  # Rôles système non modifiables
    
    def to_dict(self):
        return {
            'name': self.name,
            'description': self.description,
            'permissions': [p.value for p in self.permissions],
            'is_system_role': self.is_system_role
        }


class RBACManager:
    """Gestionnaire RBAC pour l'application"""
    
    def __init__(self, config_file: str = "/etc/userapp/rbac.json"):
        self.config_file = config_file
        self.roles: Dict[str, Role] = {}
        self.user_roles: Dict[str, Set[str]] = {}  # username -> set of role names
        
        # Initialisation avec des rôles par défaut
        self._initialize_default_roles()
        self._sync_with_system_groups()
        self._load_config()
    
    def _initialize_default_roles(self):
        """Initialise les rôles système par défaut"""
        
        # Rôle Super Admin - Accès complet
        super_admin = Role(
            name="super_admin",
            description="Super administrateur - Accès complet au système",
            permissions=set(Permission),  # Toutes les permissions
            is_system_role=True
        )
        
        # Rôle Admin Système - Gestion des utilisateurs et système
        system_admin = Role(
            name="system_admin",
            description="Administrateur système - Gestion utilisateurs et services",
            permissions={
                Permission.USER_CREATE, Permission.USER_READ, Permission.USER_UPDATE, Permission.USER_DELETE,
                Permission.GROUP_CREATE, Permission.GROUP_READ, Permission.GROUP_UPDATE, Permission.GROUP_DELETE,
                Permission.SUDO_GRANT, Permission.SUDO_REVOKE,
                Permission.SYSTEM_SERVICES, Permission.SYSTEM_PACKAGES,
                Permission.ADMIN_PANEL, Permission.LOGS_VIEW
            },
            is_system_role=True
        )
        
        # Rôle Gestionnaire Utilisateurs - Gestion des comptes uniquement
        user_manager = Role(
            name="user_manager",
            description="Gestionnaire d'utilisateurs - Création et modification des comptes",
            permissions={
                Permission.USER_CREATE, Permission.USER_READ, Permission.USER_UPDATE,
                Permission.GROUP_READ, Permission.GROUP_UPDATE,
                Permission.ADMIN_PANEL
            },
            is_system_role=True
        )
        
        # Rôle Gestionnaire Fichiers - Gestion des permissions fichiers
        file_manager = Role(
            name="file_manager",
            description="Gestionnaire de fichiers - Gestion des permissions et accès",
            permissions={
                Permission.FILE_READ, Permission.FILE_WRITE, Permission.FILE_EXECUTE,
                Permission.FILE_PERMISSIONS, Permission.USER_READ, Permission.GROUP_READ
            },
            is_system_role=True
        )
        
        # Rôle Opérateur - Lecture seule avec quelques actions
        operator = Role(
            name="operator",
            description="Opérateur - Consultation et actions limitées",
            permissions={
                Permission.USER_READ, Permission.GROUP_READ,
                Permission.FILE_READ, Permission.LOGS_VIEW
            },
            is_system_role=True
        )
        
        # Rôle Utilisateur Standard - Accès minimal
        standard_user = Role(
            name="standard_user",
            description="Utilisateur standard - Accès en lecture seule",
            permissions={
                Permission.USER_READ, Permission.GROUP_READ
            },
            is_system_role=True
        )
        
        # Ajout des rôles par défaut
        for role in [super_admin, system_admin, user_manager, file_manager, operator, standard_user]:
            self.roles[role.name] = role

    def _sync_with_system_groups(self):
        """Synchronise les rôles avec les groupes système Linux"""
        for role_name in self.roles:
            group_name = f"rbac_{role_name}"
            
            # Vérifier si le groupe existe, sinon le créer
            try:
                subprocess.run(['getent', 'group', group_name], 
                             check=True, capture_output=True)
                logger.info(f"Groupe système {group_name} existe")
            except subprocess.CalledProcessError:
                # Groupe n'existe pas, le créer
                try:
                    subprocess.run(['sudo', 'groupadd', group_name], check=True)
                    logger.info(f"Groupe système {group_name} créé")
                except subprocess.CalledProcessError as e:
                    logger.error(f"Erreur création groupe {group_name}: {e}")

    def _create_system_sudoers_for_role(self, role_name: str):
        """Crée le fichier sudoers système pour un rôle"""
        if role_name not in self.roles:
            return False
        
        role = self.roles[role_name]
        group_name = f"rbac_{role_name}"
        sudoers_file = f"/etc/sudoers.d/rbac_{role_name}"
        
        # Mapping permissions vers commandes Linux
        permission_commands = {
            Permission.USER_CREATE: ["/usr/sbin/useradd"],
            Permission.USER_UPDATE: ["/usr/sbin/usermod"],
            Permission.USER_DELETE: ["/usr/sbin/userdel"],
            Permission.GROUP_CREATE: ["/usr/sbin/groupadd"],
            Permission.GROUP_UPDATE: ["/usr/sbin/groupmod"],
            Permission.GROUP_DELETE: ["/usr/sbin/groupdel"],
            Permission.FILE_PERMISSIONS: ["/bin/chmod", "/bin/chown", "/usr/bin/setfacl"],
            Permission.SUDO_GRANT: ["/usr/bin/visudo"],
            Permission.SYSTEM_SERVICES: ["/bin/systemctl"],
            Permission.SYSTEM_PACKAGES: ["/usr/bin/apt", "/usr/bin/dpkg"],
        }
        
        # Construire les règles sudoers
        sudoers_rules = [f"# Rôle RBAC: {role_name} - {role.description}"]
        
        for permission in role.permissions:
            if permission in permission_commands:
                commands = permission_commands[permission]
                for cmd in commands:
                    sudoers_rules.append(f"%{group_name} ALL=(ALL) NOPASSWD: {cmd}")
        
        if len(sudoers_rules) == 1:  # Seulement le commentaire
            sudoers_rules.append(f"# Aucune permission système pour {role_name}")
        
        sudoers_content = "\n".join(sudoers_rules) + "\n"
        
        # Créer le fichier temporaire
        try:
            with tempfile.NamedTemporaryFile(mode='w', delete=False) as temp_file:
                temp_file.write(sudoers_content)
                temp_path = temp_file.name
            
            # Valider la syntaxe
            result = subprocess.run(['sudo', 'visudo', '-c', '-f', temp_path], 
                                  capture_output=True, text=True)
            
            if result.returncode != 0:
                logger.error(f"Syntaxe sudoers invalide pour {role_name}: {result.stderr}")
                return False
            
            # Copier avec les bonnes permissions
            subprocess.run(['sudo', 'cp', temp_path, sudoers_file], check=True)
            subprocess.run(['sudo', 'chown', 'root:root', sudoers_file], check=True)
            subprocess.run(['sudo', 'chmod', '440', sudoers_file], check=True)
            
            logger.info(f"Fichier sudoers créé pour le rôle {role_name}")
            return True
            
        except Exception as e:
            logger.error(f"Erreur création sudoers pour {role_name}: {e}")
            return False
        finally:
            # Nettoyer le fichier temporaire
            if 'temp_path' in locals():
                try:
                    os.unlink(temp_path)
                except:
                    pass
    
    def create_custom_role(self, name: str, description: str, permissions: List[str]) -> bool:
        """Crée un rôle personnalisé"""
        try:
            if name in self.roles:
                raise ValueError(f"Le rôle '{name}' existe déjà")
            
            # Conversion des permissions string en enum
            perm_set = set()
            for perm_str in permissions:
                try:
                    perm_set.add(Permission(perm_str))
                except ValueError:
                    logger.warning(f"Permission inconnue ignorée: {perm_str}")
            
            role = Role(
                name=name,
                description=description,
                permissions=perm_set,
                is_system_role=False
            )
            
            self.roles[name] = role
            
            # Créer le groupe système et le fichier sudoers
            group_name = f"rbac_{name}"
            try:
                subprocess.run(['sudo', 'groupadd', group_name], check=True)
                logger.info(f"Groupe système {group_name} créé")
            except subprocess.CalledProcessError as e:
                if "already exists" not in str(e):
                    logger.error(f"Erreur création groupe: {e}")
            
            self._create_system_sudoers_for_role(name)
            self._save_config()
            
            logger.info(f"Rôle personnalisé créé: {name}")
            return True
            
        except Exception as e:
            logger.error(f"Erreur création rôle {name}: {str(e)}")
            return False
    
    def assign_role_to_user(self, username: str, role_name: str) -> bool:
        """Assigne un rôle à un utilisateur (app + système Linux)"""
        try:
            if role_name not in self.roles:
                raise ValueError(f"Rôle '{role_name}' n'existe pas")
            
            # 1. Assignation dans l'application
            if username not in self.user_roles:
                self.user_roles[username] = set()
            
            self.user_roles[username].add(role_name)
            
            # 2. Assignation dans le système Linux
            group_name = f"rbac_{role_name}"
            try:
                subprocess.run(['sudo', 'usermod', '-aG', group_name, username], check=True)
                logger.info(f"Utilisateur {username} ajouté au groupe système {group_name}")
            except subprocess.CalledProcessError as e:
                logger.error(f"Erreur ajout utilisateur au groupe: {e}")
            
            # 3. Créer/mettre à jour le fichier sudoers si nécessaire
            self._create_system_sudoers_for_role(role_name)
            
            self._save_config()
            logger.info(f"Rôle '{role_name}' assigné à l'utilisateur '{username}'")
            return True
            
        except Exception as e:
            logger.error(f"Erreur assignation rôle: {str(e)}")
            return False
    
    def revoke_role_from_user(self, username: str, role_name: str) -> bool:
        """Révoque un rôle d'un utilisateur (app + système Linux)"""
        try:
            if username in self.user_roles and role_name in self.user_roles[username]:
                # 1. Révocation dans l'application
                self.user_roles[username].remove(role_name)
                if not self.user_roles[username]:  # Si plus de rôles
                    del self.user_roles[username]
                
                # 2. Révocation dans le système Linux
                group_name = f"rbac_{role_name}"
                try:
                    subprocess.run(['sudo', 'deluser', username, group_name], check=True)
                    logger.info(f"Utilisateur {username} retiré du groupe système {group_name}")
                except subprocess.CalledProcessError as e:
                    logger.warning(f"Erreur suppression utilisateur du groupe: {e}")
                
                self._save_config()
                logger.info(f"Rôle '{role_name}' révoqué de l'utilisateur '{username}'")
                return True
            else:
                logger.warning(f"L'utilisateur '{username}' n'a pas le rôle '{role_name}'")
                return False
                
        except Exception as e:
            logger.error(f"Erreur révocation rôle: {str(e)}")
            return False
    
    def user_has_permission(self, username: str, permission: Permission) -> bool:
        """Vérifie si un utilisateur a une permission spécifique"""
        if username not in self.user_roles:
            return False
        
        user_permissions = self.get_user_permissions(username)
        return permission in user_permissions
    
    def get_user_permissions(self, username: str) -> Set[Permission]:
        """Récupère toutes les permissions d'un utilisateur"""
        if username not in self.user_roles:
            return set()
        
        all_permissions = set()
        for role_name in self.user_roles[username]:
            if role_name in self.roles:
                all_permissions.update(self.roles[role_name].permissions)
        
        return all_permissions
    
    def get_user_roles(self, username: str) -> List[str]:
        """Récupère la liste des rôles d'un utilisateur"""
        return list(self.user_roles.get(username, set()))
    
    def get_all_roles(self) -> Dict[str, dict]:
        """Récupère tous les rôles disponibles"""
        return {name: role.to_dict() for name, role in self.roles.items()}
    
    def get_role_permissions(self, role_name: str) -> List[str]:
        """Récupère les permissions d'un rôle spécifique"""
        if role_name not in self.roles:
            return []
        return [p.value for p in self.roles[role_name].permissions]
    
    def _load_config(self):
        """Charge la configuration depuis le fichier"""
        try:
            with open(self.config_file, 'r') as f:
                config = json.load(f)
                
            # Chargement des rôles personnalisés
            for role_data in config.get('custom_roles', []):
                permissions = set()
                for perm_str in role_data['permissions']:
                    try:
                        permissions.add(Permission(perm_str))
                    except ValueError:
                        logger.warning(f"Permission ignorée: {perm_str}")
                
                role = Role(
                    name=role_data['name'],
                    description=role_data['description'],
                    permissions=permissions,
                    is_system_role=False
                )
                self.roles[role_data['name']] = role
            
            # Chargement des assignations utilisateur-rôle
            self.user_roles = {}
            for username, roles in config.get('user_roles', {}).items():
                self.user_roles[username] = set(roles)
                
        except FileNotFoundError:
            logger.info("Fichier de configuration RBAC non trouvé, utilisation des valeurs par défaut")
        except Exception as e:
            logger.error(f"Erreur chargement configuration RBAC: {str(e)}")
    
    def _save_config(self):
        """Sauvegarde la configuration dans le fichier"""
        try:
            # Création du répertoire si nécessaire
            os.makedirs(os.path.dirname(self.config_file), exist_ok=True)
            
            config = {
                'custom_roles': [
                    role.to_dict() for role in self.roles.values() 
                    if not role.is_system_role
                ],
                'user_roles': {
                    username: list(roles) 
                    for username, roles in self.user_roles.items()
                }
            }
            
            with open(self.config_file, 'w') as f:
                json.dump(config, f, indent=2)
                
        except Exception as e:
            logger.error(f"Erreur sauvegarde configuration RBAC: {str(e)}")


# Décorateur pour vérifier les permissions
def require_permission(permission: Permission):
    """Décorateur pour vérifier qu'un utilisateur a une permission"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Récupération de l'utilisateur depuis la session Flask
            current_user = session.get('username')

            if not current_user:
                return jsonify({"error": "Authentication required"}), 401

            # Vérifier si l'utilisateur a la permission
            if not rbac_manager.user_has_permission(current_user, permission):
                return jsonify({"error": "Permission denied"}), 403

            return func(*args, **kwargs)
        return wrapper
    return decorator


# Instance globale du gestionnaire RBAC
rbac_manager = RBACManager()

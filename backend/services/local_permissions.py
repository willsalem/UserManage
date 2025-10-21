import subprocess
import logging
from functools import wraps
import tempfile
import os

logger = logging.getLogger(__name__)

class LocalPermissionManager:
    """Service pour gérer les permissions locales de manière sécurisée"""
    
    def __init__(self):
        self.allowed_paths = ['/shared/', '/srv/', '/opt/', '/home/shared/', '/var/www/']
        self.allowed_commands = ['/usr/bin/apt', '/usr/bin/systemctl', '/usr/bin/dpkg', '/usr/bin/nginx']
    
    def _run_safe_command(self, cmd, sudo=False, input_text=None):
        """Exécute une commande shell de manière sécurisée"""
        if sudo:
            full_cmd = ['sudo'] + cmd
        else:
            full_cmd = cmd
        
        try:
            # Validation de sécurité
            self._validate_command(full_cmd)
            
            input_param = None
            if input_text:
                input_param = input_text.encode()
            
            result = subprocess.run(
                full_cmd, 
                check=True, 
                capture_output=True, 
                text=True, 
                timeout=30,
                input=input_param
            )
            return result.stdout
        except subprocess.CalledProcessError as e:
            error_msg = f"Command failed: {e.stderr}"
            logger.error(error_msg)
            raise Exception(error_msg)
        except subprocess.TimeoutExpired:
            error_msg = "Command timed out"
            logger.error(error_msg)
            raise Exception(error_msg)
    
    def _validate_command(self, cmd):
        """Valide que la commande est autorisée"""
        cmd_str = ' '.join(cmd)
        
        # Empêche les commandes dangereuses
        dangerous_patterns = ['rm -rf', 'chmod 777', ';', '&&', '||', '>', '<', '|', '..']
        for pattern in dangerous_patterns:
            if pattern in cmd_str:
                raise Exception(f"Command contains dangerous pattern: {pattern}")
        
        # Validation supplémentaire pour les chemins
        if any(cmd_item.startswith(('/etc/passwd', '/etc/shadow', '/root', '/boot')) for cmd_item in cmd):
            raise Exception("Access to system critical paths not allowed")
    
    def set_file_permissions(self, path, mode, owner=None, group=None):
        """Définit les permissions d'un fichier"""
        if not any(path.startswith(prefix) for prefix in self.allowed_paths):
            raise Exception(f"Path not allowed for modification: {path}")
        
        results = []
        
        if owner:
            cmd = ['chown', owner, path]
            result = self._run_safe_command(cmd, sudo=True)
            results.append(f"Owner change: {result}")
        
        if group:
            cmd = ['chgrp', group, path]
            result = self._run_safe_command(cmd, sudo=True)
            results.append(f"Group change: {result}")
        
        if mode:
            cmd = ['chmod', mode, path]
            result = self._run_safe_command(cmd, sudo=True)
            results.append(f"Permissions change: {result}")
        
        return "\n".join(results)
    
    def set_acl_permission(self, path, entity, permissions):
        """Définit une permission ACL"""
        if not any(path.startswith(prefix) for prefix in self.allowed_paths):
            raise Exception(f"Path not allowed for modification: {path}")
        
        cmd = ['setfacl', '-m', f"{entity}:{permissions}", path]
        return self._run_safe_command(cmd, sudo=True)
    
    def get_acl_permissions(self, path):
        """Récupère les permissions ACL d'un fichier"""
        if not any(path.startswith(prefix) for prefix in self.allowed_paths):
            raise Exception(f"Path not allowed for access: {path}")
        
        cmd = ['getfacl', path]
        return self._run_safe_command(cmd, sudo=False)  # getfacl ne nécessite pas toujours sudo
    
    def manage_sudo_privilege(self, username, command, action='grant'):
        """Gère les privilèges sudo pour un utilisateur"""
        # Validation de la commande
        if not any(allowed_cmd in command for allowed_cmd in self.allowed_commands):
            raise Exception(f"Command not allowed for sudo privileges: {command}")
        
        sudoers_file = f"/etc/sudoers.d/{username}-app"
        
        if action == 'grant':
            # Création du fichier sudoers
            sudoers_content = f"{username} ALL=(ALL) NOPASSWD: {command}\n"
            
            try:
                # Écriture temporaire
                with tempfile.NamedTemporaryFile(mode='w', delete=False) as temp_file:
                    temp_file.write(sudoers_content)
                    temp_path = temp_file.name
                
                # Validation de la syntaxe
                validate_cmd = ['visudo', '-c', '-f', temp_path]
                validation_result = self._run_safe_command(validate_cmd, sudo=True)
                
                if "parsed OK" in validation_result or "analyse réussie" in validation_result:
                    # Déplacement sécurisé
                    move_cmd = ['mv', temp_path, sudoers_file]
                    self._run_safe_command(move_cmd, sudo=True)
                    
                    # Définition des permissions sécurisées
                    chmod_cmd = ['chmod', '440', sudoers_file]
                    self._run_safe_command(chmod_cmd, sudo=True)
                    
                    return "Sudo privilege granted successfully"
                else:
                    raise Exception(f"Invalid sudoers syntax: {validation_result}")
                    
            except Exception as e:
                # Nettoyage en cas d'erreur
                if os.path.exists(temp_path):
                    os.unlink(temp_path)
                raise e
                
        elif action == 'revoke':
            # Suppression du fichier sudoers
            if os.path.exists(sudoers_file):
                rm_cmd = ['rm', '-f', sudoers_file]
                return self._run_safe_command(rm_cmd, sudo=True)
            return "No sudo privileges to revoke"
        
        else:
            raise Exception("Invalid action. Use 'grant' or 'revoke'")
    
    def list_file_permissions(self, path):
        """Liste les permissions détaillées d'un fichier"""
        if not any(path.startswith(prefix) for prefix in self.allowed_paths):
            raise Exception(f"Path not allowed for access: {path}")
        
        cmd = ['ls', '-la', path]
        return self._run_safe_command(cmd, sudo=False)
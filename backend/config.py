import os

class Config:
    # Configuration de base
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-here'
    
    # Répertoires Ansible
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    ANSIBLE_BASE_DIR = os.path.join(BASE_DIR, 'ansible_files')
    
    ANSIBLE_DIRS = {
        'PLAYBOOKS': os.path.join(ANSIBLE_BASE_DIR, 'playbooks'),
        'INVENTORIES': os.path.join(ANSIBLE_BASE_DIR, 'inventories'),
        'GROUP_VARS': os.path.join(ANSIBLE_BASE_DIR, 'group_vars'),
        'HOST_VARS': os.path.join(ANSIBLE_BASE_DIR, 'host_vars'),
        'LOGS': os.path.join(ANSIBLE_BASE_DIR, 'logs')
    }
    
    # Autres configurations
    ANSIBLE_CONFIG = {
        'DEFAULT_USER': 'root',
        'DEFAULT_SSH_PORT': 22,
        'TIMEOUT': 30
    }
    
    # Configuration SSH par défaut
    SSH_CONFIG = {
        'default_user': 'ansible',  # utilisateur par défaut si non spécifié
        'key_path': os.path.expanduser('~/.ssh/id_rsa'),  # clé privée de l'utilisateur courant
        'known_hosts_path': os.path.expanduser('~/.ssh/known_hosts'),
    }
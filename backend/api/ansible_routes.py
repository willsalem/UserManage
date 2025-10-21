from flask import Blueprint, request, jsonify, current_app
import os
import uuid
import subprocess  # Ajout de l'import manquant
from config import Config
from ansible.playbook_gener import PlaybookGenerator
from ansible.inventaire import InventoryManager
from ansible.run_ansible import AnsibleRunner
from ansible.ssh_checker import SSHChecker

# Créer le blueprint
ansible_bp = Blueprint('ansible', __name__)

# Store pour les tâches Ansible
ansible_tasks = {}

@ansible_bp.route('/ansible/check-ssh', methods=['POST'])
def check_ssh():
    """Vérifier la connectivité SSH sur les machines cibles"""
    try:
        data = request.json
        hosts = data.get('hosts', [])
        ansible_config = data.get('ansibleConfig', {})
        
        results = []
        
        for host in hosts:
            ip = host.get('ip')
            port = int(host.get('port', 22))
            username = ansible_config.get('connectionUser', 'root')
            
            # ✅ CRÉER ssh_checker ICI avec les bons paramètres
            ssh_checker = SSHChecker(ip, username)
            
            # Test de connectivité
            is_reachable = ssh_checker.check_port(ip, port)
            
            result = {
                'ip': ip,
                'port': port,
                'reachable': is_reachable,
                'status': 'success' if is_reachable else 'failed'
            }
            
            if is_reachable:
                if ansible_config.get('connectionType') == 'ssh_key':
                    ssh_key_path = ansible_config.get('sshKeyPath')
                    auth_result = ssh_checker.test_ssh_auth(
                        ip, port, username, ssh_key_path, None
                    )
                else:
                    password = ansible_config.get('sshPassword')
                    auth_result = ssh_checker.test_ssh_auth(
                        ip, port, username, None, password
                    )
                result['auth_status'] = auth_result
            
            results.append(result)
        
        return jsonify({
            'success': True,
            'results': results
        })
        
    except Exception as e:
        print(f"Erreur check_ssh: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ansible_bp.route('/ansible/generate-playbook', methods=['POST', 'OPTIONS'])
def generate_playbook():
    """Générer un playbook Ansible basé sur les données utilisateur"""
    if request.method == 'OPTIONS':
        response = make_response()
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    try:
        data = request.json
        users_data = data.get('users', [])
        hosts_data = data.get('hosts', [])
        group_name = data.get('group_name', 'managed_hosts')
        
        # Generate playbook
        generator = PlaybookGenerator()
        playbook_content = generator.generate_playbook(users_data, group_name)
        
        # Generate inventory
        inventory_manager = InventoryManager()
        inventory_content = inventory_manager.generate_inventory(hosts_data, group_name)
        
        operation_id = str(uuid.uuid4())
        
        # Save playbook
        playbook_path = os.path.join(
            Config.ANSIBLE_DIRS['PLAYBOOKS'], 
            f"{operation_id}_playbook.yml"
        )
        os.makedirs(os.path.dirname(playbook_path), exist_ok=True)
        with open(playbook_path, 'w', encoding='utf-8') as f:
            f.write(playbook_content)
            
        # Save inventory
        inventory_path = os.path.join(
            Config.ANSIBLE_DIRS['INVENTORIES'], 
            f"{operation_id}_inventory.ini"
        )
        os.makedirs(os.path.dirname(inventory_path), exist_ok=True)
        with open(inventory_path, 'w', encoding='utf-8') as f:
            f.write(inventory_content)
        
        return jsonify({
            'success': True,
            'operation_id': operation_id,
            'playbook_preview': playbook_content,
            'inventory_preview': inventory_content
        })
        
    except Exception as e:
        print(f"Erreur generate_playbook: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ansible_bp.route('/ansible/execute-playbook', methods=['POST', 'OPTIONS'])
def execute_playbook():
    """Exécuter un playbook Ansible"""
    if request.method == 'OPTIONS':
        response = make_response()
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    try:
        data = request.json
        operation_id = data.get('operation_id')
        
        # Verification des chemins
        playbook_path = os.path.join(Config.ANSIBLE_DIRS['PLAYBOOKS'], f"{operation_id}_playbook.yml")
        inventory_path = os.path.join(Config.ANSIBLE_DIRS['INVENTORIES'], f"{operation_id}_inventory.ini")

        # Exécution du playbook
        runner = AnsibleRunner()
        result = runner.run_playbook(playbook_path, inventory_path)

        # Formatage de la réponse
        return jsonify({
            'success': result.get('return_code') == 0,
            'message': 'User created successfully' if result.get('return_code') == 0 else 'Playbook execution failed',
            'details': {
                'stdout': result.get('stdout', ''),
                'stderr': result.get('stderr', '')
            }
        })

    except Exception as e:
        current_app.logger.error(f"[ERROR] Playbook execution failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@ansible_bp.route('/ansible/task-status/<task_id>', methods=['GET'])
def task_status(task_id):
    """Récupérer le statut d'exécution d'un playbook"""
    if task_id not in ansible_tasks:
        return jsonify({
            'success': False,
            'error': 'Tâche introuvable'
        }), 404
    
    return jsonify({
        'success': True,
        'task': ansible_tasks[task_id]
    })

@ansible_bp.route('/ansible/tasks', methods=['GET'])
def list_tasks():
    """Lister toutes les tâches Ansible"""
    return jsonify({
        'success': True,
        'tasks': ansible_tasks
    })

@ansible_bp.route('/deploy-key', methods=['POST', 'OPTIONS'])
def deploy_key():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        return response

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    username = data.get('username')
    target_host = data.get('targetHost')
    password = data.get('password')

    if not all([username, target_host, password]):
        return jsonify({'error': 'Missing required fields'}), 400

    try:
        # Utiliser sshpass pour le déploiement initial de la clé
        key_path = os.path.expanduser('~/.ssh/id_rsa.pub')
        
        # Vérifier si la clé existe
        if not os.path.exists(key_path):
            # Générer une nouvelle paire de clés si nécessaire
            subprocess.run(['ssh-keygen', '-t', 'rsa', '-N', '', '-f', os.path.expanduser('~/.ssh/id_rsa')])

        # Déployer la clé
        cmd = [
            'sshpass', '-p', password,
            'ssh-copy-id', '-o', 'StrictHostKeyChecking=no',
            f'{username}@{target_host}'
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode != 0:
            return jsonify({
                'status': 'error',
                'error': f'Failed to deploy key: {result.stderr}'
            }), 500

        # Vérifier la connexion
        checker = SSHChecker(target_host, username)
        if checker.verify_connection():
            return jsonify({
                'status': 'success',
                'message': 'SSH key deployed successfully'
            })
        else:
            return jsonify({
                'status': 'error',
                'error': 'Key deployed but connection verification failed'
            }), 500

    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': f'Error deploying key: {str(e)}'
        }), 500

@ansible_bp.route('/create-user', methods=['POST', 'OPTIONS'])
def create_user():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        return response

    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        current_app.logger.info(f"Received data: {data}")

        # Format hosts data with required fields
        hosts_data = [{
            'ip': host.get('ip'),
            'username': host.get('username'),
            'port': host.get('port', 22)  # Default to port 22 if not specified
        } for host in data.get('hosts', [])]

        users_data = data.get('users', [])
        group_name = data.get('group_name', 'managed_hosts')

        if not hosts_data or not users_data:
            return jsonify({'error': 'Missing hosts or users data'}), 400

        # Generate unique operation ID
        operation_id = str(uuid.uuid4())

        # Generate playbook and inventory with complete host information
        generator = PlaybookGenerator()
        playbook_content = generator.generate_playbook(users_data, group_name)

        inventory_manager = InventoryManager()
        inventory_content = inventory_manager.generate_inventory(
            hosts=hosts_data,
            group_name=group_name  # Remove ssh_key_path parameter
        )

        # Save files
        playbook_path = os.path.join(Config.ANSIBLE_DIRS['PLAYBOOKS'], f'{operation_id}_playbook.yml')
        inventory_path = os.path.join(Config.ANSIBLE_DIRS['INVENTORIES'], f'{operation_id}_inventory.ini')

        os.makedirs(os.path.dirname(playbook_path), exist_ok=True)
        os.makedirs(os.path.dirname(inventory_path), exist_ok=True)

        with open(playbook_path, 'w') as f:
            f.write(playbook_content)
        with open(inventory_path, 'w') as f:
            f.write(inventory_content)

        # Log generated files for debugging
        current_app.logger.info(f"Generated playbook:\n{playbook_content}")
        current_app.logger.info(f"Generated inventory:\n{inventory_content}")

        # Execute playbook
        runner = AnsibleRunner()
        result = runner.run_playbook(playbook_path, inventory_path)

        return jsonify({
            'status': 'success' if result.get('return_code') == 0 else 'error',
            'message': result.get('stdout', ''),
            'error': result.get('stderr', ''),
            'operation_id': operation_id
        })

    except Exception as e:
        current_app.logger.error(f"Error in create_user: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500
from flask import current_app
import subprocess
import json
import os
import re
from shutil import which

class AnsibleRunner:
    def __init__(self):
        if not which('ansible-playbook'):
            raise RuntimeError("ansible-playbook command not found. Please install Ansible.")

    def _parse_ansible_output(self, output):
        """Parse Ansible output into structured logs"""
        if not output:
            return []
            
        logs = []
        for line in output.splitlines():
            # Skip empty lines
            if not line.strip():
                continue
                
            # Determine log level and clean the message
            level = 'info'
            message = line
            
            if 'fatal' in line.lower():
                level = 'error'
            elif 'failed' in line.lower():
                level = 'error'
            elif 'error' in line.lower():
                level = 'error'
            elif 'warning' in line.lower():
                level = 'warning'
            
            # Add the log entry
            logs.append({
                'level': level,
                'message': message
            })
            
        return logs

    def run_playbook(self, playbook_path, inventory_path, extra_vars=None):
        try:
            # Verify files exist
            if not os.path.exists(playbook_path):
                raise FileNotFoundError(f"Playbook not found: {playbook_path}")
            if not os.path.exists(inventory_path):
                raise FileNotFoundError(f"Inventory not found: {inventory_path}")

            # Log file contents
            current_app.logger.info(f"[ANSIBLE] Playbook content:")
            with open(playbook_path, 'r') as f:
                current_app.logger.info(f.read())
                
            current_app.logger.info(f"[ANSIBLE] Inventory content:")
            with open(inventory_path, 'r') as f:
                current_app.logger.info(f.read())

            # Build command with correct SSH options
            cmd = [
                'ansible-playbook',
                '-i', inventory_path,
                playbook_path,
                '-v',
                '--ssh-extra-args', '-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null'
            ]
            
            if extra_vars:
                cmd.extend(['--extra-vars', json.dumps(extra_vars)])

            # Set environment variables
            env = os.environ.copy()
            env['ANSIBLE_HOST_KEY_CHECKING'] = 'False'
            
            # Create ansible.cfg in the working directory
            ansible_cfg_path = os.path.join(os.path.dirname(playbook_path), 'ansible.cfg')
            with open(ansible_cfg_path, 'w') as f:
                f.write("""[defaults]
host_key_checking = False
timeout = 30

[ssh_connection]
pipelining = True
""")

            current_app.logger.info(f"[ANSIBLE] Running command: {' '.join(cmd)}")
            current_app.logger.info(f"[ANSIBLE] Working directory: {os.path.dirname(playbook_path)}")

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=os.path.dirname(playbook_path),
                env=env
            )

            # Log output
            current_app.logger.info(f"[ANSIBLE] Return code: {result.returncode}")
            if result.stdout:
                for line in result.stdout.splitlines():
                    current_app.logger.info(f"[ANSIBLE] STDOUT: {line}")
            if result.stderr:
                for line in result.stderr.splitlines():
                    current_app.logger.error(f"[ANSIBLE] STDERR: {line}")

            parsed_logs = self._parse_ansible_output(result.stdout)
            success = result.returncode == 0

            return {
                'success': success,
                'return_code': result.returncode,
                'stdout': result.stdout,
                'stderr': result.stderr,
                'logs': parsed_logs
            }

        except Exception as e:
            current_app.logger.exception(f"[ANSIBLE] Playbook execution error: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'logs': [{'level': 'error', 'message': str(e)}]
            }

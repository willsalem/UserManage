from flask import current_app
import socket
import paramiko
import os
from contextlib import closing

class SSHChecker:
    def __init__(self, hostname, username, private_key_path=None):
        self.hostname = hostname
        self.username = username
        self.private_key_path = private_key_path or os.path.expanduser('~/.ssh/id_rsa')

    def check_port(self, host, port, timeout=5):
        current_app.logger.info(f"[ANSIBLE] Vérification port {port} sur {host}")
        try:
            with closing(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) as sock:
                sock.settimeout(timeout)
                result = sock.connect_ex((host, port))
                return result == 0
        except Exception as e:
            current_app.logger.error(f"[ANSIBLE] Erreur check_port {host}:{port} -> {e}")
            return False

    def test_ssh_auth(self, host, port, username, ssh_key_path=None, password=None, timeout=5):
        try:
            client = paramiko.SSHClient()
            client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            if ssh_key_path:
                # Expand path and check existence
                ssh_key_path = os.path.expanduser(ssh_key_path)
                current_app.logger.info(f"[SSH] Using key: {ssh_key_path}")
                
                if not os.path.exists(ssh_key_path):
                    current_app.logger.error(f"[SSH] Key not found: {ssh_key_path}")
                    return False

                # Try to load the key and determine its type
                try:
                    key = None
                    for key_class in (paramiko.RSAKey, paramiko.Ed25519Key, paramiko.ECDSAKey):
                        try:
                            key = key_class.from_private_key_file(ssh_key_path)
                            current_app.logger.info(f"[SSH] Successfully loaded {key_class.__name__}")
                            break
                        except:
                            continue
                    
                    if key is None:
                        current_app.logger.error("[SSH] Could not load key with any supported format")
                        return False

                    connect_kwargs = {
                        'hostname': host,
                        'port': port,
                        'username': username,
                        'pkey': key,
                        'timeout': timeout
                    }
                except Exception as key_error:
                    current_app.logger.error(f"[SSH] Key loading error: {str(key_error)}")
                    return False
            else:
                connect_kwargs = {
                    'hostname': host,
                    'port': port,
                    'username': username,
                    'password': password,
                    'timeout': timeout
                }
            
            current_app.logger.info(f"[SSH] Connecting to {username}@{host}:{port}")
            client.connect(**connect_kwargs)
            
            # Verify connection with a simple command
            stdin, stdout, stderr = client.exec_command('echo "Test connection"')
            result = stdout.read().decode().strip()
            error = stderr.read().decode().strip()
            
            if error:
                current_app.logger.error(f"[SSH] Command error: {error}")
                return False
                
            current_app.logger.info(f"[SSH] Connection test result: {result}")
            return True
            
        except Exception as e:
            current_app.logger.error(f"[SSH] Connection failed: {str(e)}")
            import traceback
            current_app.logger.error(traceback.format_exc())
            return False
            
        finally:
            client.close()

    def verify_connection(self):
        client = paramiko.SSHClient()
        client.load_system_host_keys()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

        try:
            client.connect(
                self.hostname,
                username=self.username,
                key_filename=self.private_key_path,
                timeout=5
            )
            return True
        except Exception as e:
            raise Exception(f"SSH connection failed: {str(e)}")
        finally:
            client.close()

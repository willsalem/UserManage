from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO
from config import Config
from auth.auth import auth_bp
from api.system_routes import system_bp
from api.users_routes import users_bp
from api.groups_routes import groups_bp
from api.ansible_routes import ansible_bp
from api.console import console_bp
from ansible.ssh_checker import SSHChecker
from ansible.playbook_gener import PlaybookGenerator
from ansible.inventaire import InventoryManager
from ansible.run_ansible import AnsibleRunner
import uuid
import threading
from datetime import datetime
from logs.logger import setup_logger
from api.logs_routes import logs_bp

# Variable globale pour SocketIO
socketio = None

def create_app():
    global socketio
    
    app = Flask(__name__)
    app.config.from_object(Config)
    setup_logger(app)

    CORS(app, resources={
        r"/api/*": {
        "origins": ["http://localhost:5173"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],  # Ajout de OPTIONS
        "allow_headers": ["Content-Type"],
        "supports_credentials": True  # Important pour les requêtes avec credentials
    },
        r"/auth/*": {
            "origins": ["http://localhost:5173"],
            "methods": ["POST"],
            "allow_headers": ["Content-Type"]
        }
    })
    
    # Initialisation de SocketIO
    socketio = SocketIO(app, cors_allowed_origins="*")
    
    # Enregistrer les blueprints
    app.register_blueprint(auth_bp, url_prefix='/auth/auth')
    app.register_blueprint(system_bp, url_prefix='/api')
    app.register_blueprint(users_bp, url_prefix='/api')
    app.register_blueprint(ansible_bp, url_prefix='/api/ansible')
    app.register_blueprint(groups_bp, url_prefix='/api')
    app.register_blueprint(console_bp, url_prefix='/api')
    app.register_blueprint(logs_bp, url_prefix="/api")

    return app

if __name__ == '__main__':
    app = create_app()
    socketio.run(app, debug=True, host="0.0.0.0")
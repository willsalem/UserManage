from flask import Blueprint, jsonify
import platform
import socket
import psutil


system_bp = Blueprint('system', __name__)

@system_bp.route('/system/info', methods=['GET'])
def get_system_info():
    """Récupère les informations système"""
    try:
        system_info = {
            'hostname': socket.gethostname(),
            'platform': platform.system(),
            'platform_release': platform.release(),
            'platform_version': platform.version(),
            'architecture': platform.machine(),
            'processor': platform.processor(),
            'cpu_count': psutil.cpu_count(),
            'memory': {
                'total': psutil.virtual_memory().total,
                'available': psutil.virtual_memory().available,
                'percent': psutil.virtual_memory().percent
            },
            'disk': {
                'total': psutil.disk_usage('/').total,
                'used': psutil.disk_usage('/').used,
                'free': psutil.disk_usage('/').free
            }
        }
        return jsonify(system_info), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@system_bp.route('/system/cpu', methods=['GET'])
def get_cpu_info():
    """Récupère les informations CPU"""
    try:
        cpu_info = {
            'cpu_percent': psutil.cpu_percent(interval=1),
            'cpu_count': psutil.cpu_count(),
            'cpu_freq': psutil.cpu_freq()._asdict() if psutil.cpu_freq() else None
        }
        return jsonify(cpu_info), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@system_bp.route('/system/memory', methods=['GET'])
def get_memory_info():
    """Récupère les informations mémoire"""
    try:
        memory = psutil.virtual_memory()
        memory_info = {
            'total': memory.total,
            'available': memory.available,
            'percent': memory.percent,
            'used': memory.used,
            'free': memory.free
        }
        return jsonify(memory_info), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@system_bp.route('/health', methods=['GET'])
def health_check():
    """Vérification de l'état du serveur"""
    return jsonify({"status": "OK", "message": "Server is running"}), 200
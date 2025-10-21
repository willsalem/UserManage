import logging
from logging.handlers import RotatingFileHandler
import os

def setup_logger(app):
    log_dir = os.path.join(os.path.dirname(__file__), "logs")
    os.makedirs(log_dir, exist_ok=True)

    file_handler = RotatingFileHandler(
        os.path.join(log_dir, "app.log"),
        maxBytes=5*1024*1024,   # 5 MB par fichier
        backupCount=5,          # garder 5 anciens logs
    )
    file_handler.setLevel(logging.INFO)
    file_handler.setFormatter(logging.Formatter(
        "[%(asctime)s] %(levelname)s in %(module)s: %(message)s"
    ))

    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)

    error_handler = RotatingFileHandler(
    os.path.join(log_dir, "error.log"),
    maxBytes=5*1024*1024,
    backupCount=5,
)
    error_handler.setLevel(logging.ERROR)
    error_handler.setFormatter(logging.Formatter(
    "[%(asctime)s] %(levelname)s in %(module)s: %(message)s"
    ))
    app.logger.addHandler(error_handler)


    # Handler spécifique Ansible
    ansible_handler = RotatingFileHandler(
        os.path.join(log_dir, "ansible.log"),
        maxBytes=5*1024*1024,
        backupCount=5
    )
    ansible_handler.setLevel(logging.INFO)
    ansible_handler.setFormatter(logging.Formatter(
        "[%(asctime)s] [ANSIBLE] %(levelname)s in %(module)s: %(message)s"
    ))
    app.logger.addHandler(ansible_handler)

    app.logger.setLevel(logging.INFO)
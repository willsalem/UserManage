from flask import current_app
from jinja2 import Environment, FileSystemLoader
from pathlib import Path
import yaml
import json
import jinja2
import os

class PlaybookGenerator:
    def __init__(self, templates_dir=None):
        if templates_dir is None:
            base_dir = Path(__file__).parent
            templates_dir = base_dir / "templates"
            if not templates_dir.exists():
                templates_dir = base_dir

        self.env = Environment(
            loader=FileSystemLoader(str(templates_dir)),
            autoescape=False,
            trim_blocks=True,
            lstrip_blocks=True
        )
        # Ajouter le filtre to_json
        self.env.filters['to_json'] = lambda v: json.dumps(v)

    def generate_playbook(self, data, target_group="target_hosts", action="add"):
        try:
            template_file = "add_user.yml.j2"
            template = self.env.get_template(template_file)
            current_app.logger.info(f"[ANSIBLE] Génération playbook pour {target_group}")

            # Créer le bon contexte pour le template
            context = {
                "group_name": target_group,
                "users": data if isinstance(data, list) else [data]
            }

            playbook_content = template.render(**context)

            # Valider que le YAML généré est correct
            try:
                yaml.safe_load(playbook_content)
            except yaml.YAMLError as e:
                current_app.logger.error(f"[ANSIBLE] Erreur YAML: {str(e)}")
                raise

            return playbook_content

        except Exception as e:
            current_app.logger.error(f"[ANSIBLE] Erreur génération playbook: {str(e)}")
            raise

    def generate_user_playbook(self, data):
        template = self.env.get_template('add_user.yml.j2')
        return template.render(data)

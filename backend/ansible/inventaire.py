from flask import current_app
from jinja2 import Environment, FileSystemLoader
from pathlib import Path

class InventoryManager:
    def __init__(self):
        base_dir = Path(__file__).parent
        templates_dir = base_dir / 'templates'
        self.env = Environment(loader=FileSystemLoader(str(templates_dir)))

    def generate_inventory(self, hosts, group_name='managed_hosts'):
        try:
            current_app.logger.info(f"[ANSIBLE] Génération inventaire pour {len(hosts)} hôtes, groupe={group_name}")
            template = self.env.get_template('inventory.ini.j2')
            
            return template.render(
                hosts=hosts,
                group_name=group_name
            )
        except Exception as e:
            current_app.logger.error(f"[ANSIBLE] Erreur génération inventaire: {str(e)}")
            raise

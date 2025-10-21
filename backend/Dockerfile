# Étape 1 : Image de base avec Python et Ansible
FROM python:3.12-slim

# Empêche l'affichage des messages d'entrée utilisateur pendant le build
ENV DEBIAN_FRONTEND=noninteractive

# Installer Ansible et dépendances
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    ansible ssh curl netcat-openbsd && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers dans le conteneur
COPY . .

# Installer les dépendances Python
RUN pip install --no-cache-dir -r requirements.txt

# Exposer le port Flask
EXPOSE 5000

# Lancer l’application Flask
CMD ["python", "app.py"]

# Pour s'assurer que l'app peut lire les fichiers systèmes
USER root

#!/bin/bash

username="$1"
password="$2"
groupe_principal="${3:-users}"
gecos="${4:-$username}"
home_dir="${5:-/home/$username}"
shell="${6:-/bin/bash}"
expire_date="$7"
groupes_secondaires="$8"

# Validation des paramètres obligatoires
if [ -z "$username" ]; then
    echo "Erreur: Nom d'utilisateur requis."
    echo "Usage: $0 <username> [password] [groupe_principal] [gecos] [home_dir] [shell] [expire_date] [groupes_secondaires]"
    exit 1
fi

# Vérifie si l'utilisateur existe déjà
if id "$username" &>/dev/null; then
    echo "Erreur: L'utilisateur '$username' existe déjà."
    exit 2
fi

# Vérifie si le groupe principal existe
if ! getent group "$groupe_principal" >/dev/null 2>&1; then
    echo "Avertissement: Le groupe '$groupe_principal' n'existe pas, utilisation du groupe 'users'."
    groupe_principal="users"
fi

# Construction de la commande useradd avec sudo
cmd="sudo useradd -m -d \"$home_dir\" -s \"$shell\" -c \"$gecos\" -g \"$groupe_principal\""

if [ -n "$expire_date" ]; then
    # Valide le format de date
    if ! date -d "$expire_date" >/dev/null 2>&1; then
        echo "Erreur: Format de date invalide. Utilisez YYYY-MM-DD."
        exit 4
    fi
    cmd="$cmd -e $expire_date"
fi

if [ -n "$groupes_secondaires" ]; then
    # Vérifie que tous les groupes secondaires existent
    IFS=' ' read -ra GROUPS <<< "$groupes_secondaires"
    valid_groups=""
    for group in "${GROUPS[@]}"; do
        if getent group "$group" >/dev/null 2>&1; then
            if [ -z "$valid_groups" ]; then
                valid_groups="$group"
            else
                valid_groups="$valid_groups,$group"
            fi
        else
            echo "Avertissement: Le groupe secondaire '$group' n'existe pas, ignoré."
        fi
    done
    if [ -n "$valid_groups" ]; then
        cmd="$cmd -G \"$valid_groups\""
    fi
fi

cmd="$cmd \"$username\""

# Exécution de la commande
echo "Création de l'utilisateur avec la commande: $cmd"
eval $cmd
if [ $? -ne 0 ]; then
    echo "Erreur: Échec lors de l'ajout de l'utilisateur."
    exit 6
fi

# Définit le mot de passe si fourni
if [ -n "$password" ]; then
    echo "$username:$password" | sudo chpasswd
    if [ $? -eq 0 ]; then
        echo "Mot de passe défini pour '$username'."
        # Force le changement à la première connexion
        sudo chage -d 0 "$username"
    else
        echo "Avertissement: Impossible de définir le mot de passe."
    fi
fi

echo "Succès: Utilisateur '$username' ajouté avec succès."
echo "  - Groupe principal: $groupe_principal"
echo "  - Répertoire: $home_dir"
echo "  - Shell: $shell"
if [ -n "$valid_groups" ]; then
    echo "  - Groupes secondaires: $valid_groups"
fi
#!/bin/bash

# Script de suppression de groupe avec gestion des arguments
GROUPNAME=$1
FORCE_DELETE=${2:-"false"}

# Fonction d'aide
show_usage() {
    echo "Usage: $0 <group_name> [--force]"
    echo "  --force : Force la suppression même si des utilisateurs ont ce groupe comme groupe primaire"
    exit 1
}

# Vérification des arguments
if [ -z "$GROUPNAME" ]; then
    echo '{"error": "Nom du groupe requis"}' >&2
    exit 1
fi

# Gestion de l'option --force
if [ "$2" = "--force" ]; then
    FORCE_DELETE="true"
fi

# Vérification de l'existence du groupe
if ! getent group "$GROUPNAME" > /dev/null 2>&1; then
    echo "{\"error\": \"Le groupe '$GROUPNAME' n'existe pas.\"}" >&2
    exit 1
fi

# Récupération du GID du groupe
GROUP_GID=$(getent group "$GROUPNAME" | cut -d: -f3)

# Vérification si des utilisateurs ont ce groupe comme groupe primaire
PRIMARY_USERS=$(awk -F: -v gid="$GROUP_GID" '$4 == gid {print $1}' /etc/passwd)

if [ -n "$PRIMARY_USERS" ] && [ "$FORCE_DELETE" != "true" ]; then
    echo "{\"error\": \"Impossible de supprimer : des utilisateurs ont ce groupe comme groupe primaire: $PRIMARY_USERS. Utilisez --force pour forcer la suppression.\"}" >&2
    exit 1
fi

# Vérification s'il existe un utilisateur avec le même nom que le groupe
if getent passwd "$GROUPNAME" > /dev/null 2>&1; then
    echo "{\"error\": \"Impossible de supprimer : un utilisateur porte le même nom que ce groupe.\"}" >&2
    exit 1
fi

# Suppression du groupe
if groupdel "$GROUPNAME" 2>/dev/null; then
    echo "{\"status\": \"success\", \"message\": \"Groupe supprimé avec succès.\", \"group\": \"$GROUPNAME\"}"
    exit 0
else
    # Récupération du code d'erreur pour un diagnostic plus précis
    case $? in
        6)
            echo "{\"error\": \"Le groupe '$GROUPNAME' n'existe pas.\"}" >&2
            ;;
        8)
            echo "{\"error\": \"Impossible de supprimer le groupe '$GROUPNAME' : des utilisateurs l'utilisent encore comme groupe primaire.\"}" >&2
            ;;
        10)
            echo "{\"error\": \"Impossible de mettre à jour les fichiers de groupes.\"}" >&2
            ;;
        *)
            echo "{\"error\": \"Échec de la suppression du groupe (code d'erreur: $?). Vérifiez les permissions et les dépendances.\"}" >&2
            ;;
    esac
    exit 1
fi
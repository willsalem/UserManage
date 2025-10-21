#!/bin/bash

# Script pour modifier un groupe (nom et/ou GID)

# Fonction d'aide
usage() {
    echo "Usage: $0 <group_name> [--new-name <new_name>] [--gid <new_gid>]"
    echo "Exemples:"
    echo "  $0 mongroupe --new-name nouveaunom"
    echo "  $0 mongroupe --gid 1001"
    echo "  $0 mongroupe --new-name nouveaunom --gid 1001"
}

# Vérification des arguments minimum
if [ $# -lt 2 ]; then
    echo '{"error": "Arguments insuffisants. Usage: script <group_name> [--new-name <new_name>] [--gid <new_gid>]"}' >&2
    exit 1
fi

OLDNAME=$1
shift

NEW_NAME=""
NEW_GID=""

# Parse des arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --new-name)
            NEW_NAME="$2"
            shift 2
            ;;
        --gid)
            NEW_GID="$2"
            shift 2
            ;;
        *)
            echo '{"error": "Option inconnue: '$1'"}' >&2
            exit 1
            ;;
    esac
done

# Vérification que le groupe existe
if ! grep -q "^$OLDNAME:" /etc/group; then
    echo '{"error": "Groupe '$OLDNAME' introuvable."}' >&2
    exit 1
fi

# Vérification qu'au moins une modification est demandée
if [ -z "$NEW_NAME" ] && [ -z "$NEW_GID" ]; then
    echo '{"error": "Aucune modification spécifiée (--new-name ou --gid requis)"}' >&2
    exit 1
fi

# Modification du nom si spécifié
if [ -n "$NEW_NAME" ]; then
    # Vérifier que le nouveau nom n'existe pas déjà
    if grep -q "^$NEW_NAME:" /etc/group; then
        echo '{"error": "Le groupe '$NEW_NAME' existe déjà."}' >&2
        exit 1
    fi
    
    if ! sudo groupmod -n "$NEW_NAME" "$OLDNAME" 2>/dev/null; then
        echo '{"error": "Échec de la modification du nom du groupe"}' >&2
        exit 1
    fi
    OLDNAME="$NEW_NAME"  # Mettre à jour pour la modification GID éventuelle
fi

# Modification du GID si spécifié
if [ -n "$NEW_GID" ]; then
    # Vérifier que le GID n'est pas déjà utilisé
    if getent group "$NEW_GID" > /dev/null 2>&1; then
        echo '{"error": "Le GID '$NEW_GID' est déjà utilisé par un autre groupe."}' >&2
        exit 1
    fi
    
    if ! sudo groupmod -g "$NEW_GID" "$OLDNAME" 2>/dev/null; then
        echo '{"error": "Échec de la modification du GID du groupe"}' >&2
        exit 1
    fi
fi

# Succès
RESULT='{"status": "success", "message": "Groupe modifié avec succès"'
if [ -n "$NEW_NAME" ]; then
    RESULT="$RESULT"', "new_name": "'$NEW_NAME'"'
fi
if [ -n "$NEW_GID" ]; then
    RESULT="$RESULT"', "new_gid": "'$NEW_GID'"'
fi
RESULT="$RESULT"'}'

echo "$RESULT"
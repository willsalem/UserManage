#!/bin/bash

# Script pour retirer un utilisateur d'un groupe
GROUPNAME=$1
USERNAME=$2


# Vérification des arguments
if [ -z "$GROUPNAME" ] || [ -z "$USERNAME" ]; then
    echo "{\"error\": \"Nom du groupe et nom d'utilisateur requis\"}" >&2
    exit 1
fi

# Vérification de l'existence du groupe
if ! getent group "$GROUPNAME" > /dev/null 2>&1; then
    echo "{\"error\": \"Le groupe '$GROUPNAME' n'existe pas.\"}" >&2
    exit 1
fi

# Vérification de l'existence de l'utilisateur
if ! getent passwd "$USERNAME" > /dev/null 2>&1; then
    echo "{\"error\": \"L'utilisateur '$USERNAME' n'existe pas.\"}" >&2
    exit 1
fi

# Récupération du GID du groupe
GROUP_GID=$(getent group "$GROUPNAME" | cut -d: -f3)

# Vérification si c'est le groupe primaire de l'utilisateur
USER_PRIMARY_GID=$(getent passwd "$USERNAME" | cut -d: -f4)

if [ "$GROUP_GID" = "$USER_PRIMARY_GID" ]; then
    echo "{\"error\": \"Impossible de retirer l'utilisateur '$USERNAME' : '$GROUPNAME' est son groupe primaire. Changez d'abord le groupe primaire de l'utilisateur.\"}" >&2
    exit 1
fi

# Vérification si l'utilisateur est membre du groupe (groupe supplémentaire)
if ! groups "$USERNAME" 2>/dev/null | grep -q "\b$GROUPNAME\b"; then
    echo "{\"warning\": \"L'utilisateur '$USERNAME' n'est pas membre du groupe '$GROUPNAME'.\", \"group\": \"$GROUPNAME\", \"user\": \"$USERNAME\", \"status\": \"not_member\"}"
    exit 0
fi

# Récupération de la liste actuelle des groupes supplémentaires de l'utilisateur
CURRENT_GROUPS=$(groups "$USERNAME" 2>/dev/null | cut -d: -f2 | sed 's/^ *//' | tr ' ' '\n' | grep -v "^$USERNAME$" | grep -v "^$GROUPNAME$" | tr '\n' ',' | sed 's/,$//')

# Retrait de l'utilisateur du groupe en redéfinissant ses groupes supplémentaires
if [ -n "$CURRENT_GROUPS" ]; then
    # L'utilisateur a d'autres groupes supplémentaires
    if usermod -G "$CURRENT_GROUPS" "$USERNAME" 2>/dev/null; then
        echo "{\"status\": \"success\", \"message\": \"Utilisateur '$USERNAME' retiré du groupe '$GROUPNAME' avec succès.\", \"group\": \"$GROUPNAME\", \"user\": \"$USERNAME\"}"
        exit 0
    fi
else
    # L'utilisateur n'a aucun autre groupe supplémentaire, on vide la liste
    if usermod -G "" "$USERNAME" 2>/dev/null; then
        echo "{\"status\": \"success\", \"message\": \"Utilisateur '$USERNAME' retiré du groupe '$GROUPNAME' avec succès.\", \"group\": \"$GROUPNAME\", \"user\": \"$USERNAME\"}"
        exit 0
    fi
fi

# Si on arrive ici, c'est qu'il y a eu une erreur
case $? in
    1)
        echo "{\"error\": \"Impossible de mettre à jour les fichiers de mots de passe.\"}" >&2
        ;;
    2)
        echo "{\"error\": \"Syntaxe de commande invalide.\"}" >&2
        ;;
    6)
        echo "{\"error\": \"L'utilisateur '$USERNAME' n'existe pas.\"}" >&2
        ;;
    9)
        echo "{\"error\": \"Le nom d'utilisateur '$USERNAME' est déjà utilisé.\"}" >&2
        ;;
    10)
        echo "{\"error\": \"Impossible de mettre à jour les fichiers de groupes.\"}" >&2
        ;;
    12)
        echo "{\"error\": \"Impossible de créer le répertoire home.\"}" >&2
        ;;
    13)
        echo "{\"error\": \"Impossible de créer le répertoire de messagerie.\"}" >&2
        ;;
    14)
        echo "{\"error\": \"Impossible de mettre à jour les fichiers SELinux.\"}" >&2
        ;;
    *)
        echo "{\"error\": \"Échec du retrait de l'utilisateur du groupe (code d'erreur: $?). Vérifiez les permissions.\"}" >&2
        ;;
esac
exit 1
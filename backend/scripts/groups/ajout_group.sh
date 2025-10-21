#!/bin/bash

# Usage: ./group_add.sh <groupname> [gid]
GROUPNAME=$1
GID=$2

if [ -z "$GROUPNAME" ]; then
    echo '{"error": "Nom du groupe manquant."}' >&2
    exit 1
fi

if grep -q "^$GROUPNAME:" /etc/group; then
    echo '{"error": "Le groupe existe déjà."}' >&2
    exit 1
fi

if [ -n "$GID" ]; then
    sudo groupadd -g "$GID" "$GROUPNAME" 2>/dev/null
else
    sudo groupadd "$GROUPNAME" 2>/dev/null
fi

if [ $? -eq 0 ]; then
    echo '{"status": "success", "message": "Groupe créé.", "group": "'$GROUPNAME'"}'
else
    echo '{"error": "Échec de la création (droits insuffisants ?)"}' >&2
    exit 1
fi
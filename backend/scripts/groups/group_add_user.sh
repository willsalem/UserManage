#!/bin/bash

# Vérification du nombre d'arguments minimum
if [ $# -lt 2 ]; then
    echo "{\"overall_success\": false, \"error\": \"Usage: $0 <utilisateur> <groupe1> [groupe2] ...\"}" >&2
    exit 1
fi

USER="$1"
shift

# Debug: afficher tous les arguments reçus
echo "DEBUG: Utilisateur: '$USER'" >&2
echo "DEBUG: Nombre d'arguments restants: $#" >&2
echo "DEBUG: Tous les groupes: $*" >&2

RESULTS=()
SUCCESS_COUNT=0
FAIL_COUNT=0
TOTAL_GROUPS=$#

# Vérification de l'existence de l'utilisateur
if ! id "$USER" &>/dev/null; then
    echo "{\"overall_success\": false, \"error\": \"Utilisateur '$USER' inexistant\"}"
    exit 1
fi

# Traitement de chaque groupe
for GROUP in "$@"; do
    # Nettoyage du nom du groupe (suppression des espaces)
    GROUP=$(echo "$GROUP" | xargs)
    
    echo "DEBUG: Traitement du groupe: '$GROUP'" >&2
    
    if [ -z "$GROUP" ]; then
        RESULTS+=("{\"group\": \"(vide)\", \"success\": false, \"error\": \"Nom de groupe vide\"}")
        FAIL_COUNT=$((FAIL_COUNT+1))
        continue
    fi
    
    # Vérification de l'existence du groupe
    if getent group "$GROUP" > /dev/null 2>&1; then
        # Vérification si l'utilisateur est déjà dans le groupe
        if id -nG "$USER" | grep -qw "$GROUP"; then
            RESULTS+=("{\"group\": \"$GROUP\", \"success\": true, \"message\": \"Déjà membre\"}")
            SUCCESS_COUNT=$((SUCCESS_COUNT+1))
        else
            # Ajout de l'utilisateur au groupe
            if usermod -aG "$GROUP" "$USER" 2>/dev/null; then
                RESULTS+=("{\"group\": \"$GROUP\", \"success\": true, \"message\": \"Ajouté avec succès\"}")
                SUCCESS_COUNT=$((SUCCESS_COUNT+1))
            else
                RESULTS+=("{\"group\": \"$GROUP\", \"success\": false, \"error\": \"Erreur lors de l'ajout (permissions insuffisantes?)\"}")
                FAIL_COUNT=$((FAIL_COUNT+1))
            fi
        fi
    else
        RESULTS+=("{\"group\": \"$GROUP\", \"success\": false, \"error\": \"Groupe inexistant\"}")
        FAIL_COUNT=$((FAIL_COUNT+1))
    fi
done

# Génération du JSON de sortie
echo "{"
echo "  \"user\": \"$USER\","
echo "  \"results\": ["

# Construction du tableau de résultats
first=true
for result in "${RESULTS[@]}"; do
    if [ "$first" = true ]; then
        echo "    $result"
        first=false
    else
        echo "    ,$result"
    fi
done

echo "  ],"
echo "  \"summary\": {"
echo "    \"total\": $TOTAL_GROUPS,"
echo "    \"success\": $SUCCESS_COUNT,"
echo "    \"failed\": $FAIL_COUNT"
echo "  },"
echo "  \"overall_success\": $([ $FAIL_COUNT -eq 0 ] && echo true || echo false)"
echo "}"
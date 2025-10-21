#!/bin/bash

# Usage: ./delete_user.sh username [--remove-home] [--force] [--remove-group]

username=""
userdel_opts=()
remove_group=false

# Parse arguments
while [[ $# -gt 0 ]]; do
    case "$1" in
        --remove-home)
            userdel_opts+=("-r")
            shift
            ;;
        --remove-all-files)
            # Equivalent à --remove-home pour userdel
            userdel_opts+=("-r")
            shift
            ;;
        --force)
            userdel_opts+=("-f")
            shift
            ;;
        --remove-group)
            remove_group=true
            shift
            ;;
        --backup-to)
            if [[ -n "$2" ]]; then
                echo "Attention: --backup-to n'est pas supporté par userdel. Ignoré."
                shift 2
            else
                echo "Erreur: --backup-to nécessite un argument."
                exit 1
            fi
            ;;
        *)
            if [[ -z "$username" ]]; then
                username="$1"
                shift
            else
                echo "Argument inconnu: $1"
                exit 1
            fi
            ;;
    esac
done

if [[ -z "$username" ]]; then
    echo "Erreur: Veuillez fournir le nom d'utilisateur à supprimer."
    exit 1
fi

# Vérifier si l'utilisateur existe
if ! id "$username" &>/dev/null; then
    echo "Erreur: L'utilisateur $username n'existe pas."
    exit 1
fi

# Vérifier les permissions et verrous
if [[ ! -w /etc/passwd ]]; then
    echo "Erreur: Permissions insuffisantes pour modifier /etc/passwd"
    exit 1
fi

# Nettoyer d'éventuels verrous
for lockfile in /etc/passwd.lock /etc/shadow.lock /etc/group.lock; do
    if [[ -f "$lockfile" ]]; then
        echo "Attention: Fichier de verrouillage détecté: $lockfile"
        echo "Suppression du verrou..."
        rm -f "$lockfile"
    fi
done

# Récupérer le groupe principal de l'utilisateur pour la suppression optionnelle
if [[ "$remove_group" == true ]]; then
    primary_group=$(id -gn "$username" 2>/dev/null)
fi

echo "Suppression de l'utilisateur $username avec les options: ${userdel_opts[*]}"

# Tentative avec retry en cas d'échec de verrouillage
max_retries=3
retry_count=0

while [[ $retry_count -lt $max_retries ]]; do
    sudo userdel "${userdel_opts[@]}" "$username" 2>/tmp/userdel_error.log
    status=$?
    
    if [[ $status -eq 0 ]]; then
        break
    elif grep -q "unable to lock password file" /tmp/userdel_error.log; then
        echo "Tentative $((retry_count + 1))/$max_retries: Fichier verrouillé, nouvel essai dans 2 secondes..."
        sleep 2
        retry_count=$((retry_count + 1))
        
        # Nettoyer les verrous entre les tentatives
        rm -f /etc/passwd.lock /etc/shadow.lock /etc/group.lock 2>/dev/null
    else
        echo "Erreur lors de la suppression:"
        cat /tmp/userdel_error.log
        break
    fi
done

rm -f /tmp/userdel_error.log

if [[ $status -eq 0 ]]; then
    echo "SUCCESS: L'utilisateur $username a été supprimé avec succès."
    
    # Supprimer le groupe principal si demandé et s'il existe encore
    if [[ "$remove_group" == true && -n "$primary_group" ]]; then
        if getent group "$primary_group" &>/dev/null; then
            echo "INFO: Suppression du groupe $primary_group..."
            groupdel "$primary_group" 2>/dev/null
            group_del_status=$?
            if [[ $group_del_status -eq 0 ]]; then
                echo "SUCCESS: Groupe $primary_group supprimé."
            elif [[ $group_del_status -eq 8 ]]; then
                echo "INFO: Le groupe $primary_group est utilisé par d'autres utilisateurs, conservation du groupe."
            else
                echo "WARNING: Impossible de supprimer le groupe $primary_group."
            fi
        else
            echo "INFO: Le groupe $primary_group n'existe plus."
        fi
    fi
else
    echo "ERROR: Échec de la suppression de l'utilisateur $username après $max_retries tentatives."
fi

# Vérification finale
echo "INFO: Vérification de la suppression de l'utilisateur..."
if ! id "$username" &>/dev/null; then
    echo "SUCCESS: Confirmation - L'utilisateur $username a été définitivement supprimé."
else
    echo "ERROR: L'utilisateur $username existe toujours dans le système."
    exit 1
fi

exit $status
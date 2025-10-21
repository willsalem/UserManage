#!/bin/bash
# Script de modification d'utilisateur - Version non-interactive pour API

# Vérification des arguments
if [ $# -lt 1 ]; then
    echo "Usage: $0 <username> [options]"
    echo "Options:"
    echo "  --password <password>    Modifier le mot de passe"
    echo "  --gecos <full_name>      Modifier le nom complet"
    echo "  --home <home_dir>        Modifier le répertoire personnel"
    echo "  --shell <shell>          Modifier le shell"
    echo "  --expire <date>          Modifier la date d'expiration (YYYY-MM-DD)"
    echo "  --primary-group <group>  Modifier le groupe principal"
    echo "  --secondary-groups <groups> Modifier les groupes secondaires (séparés par des virgules)"
    exit 1
fi

username="$1"
shift

# Vérifier si l'utilisateur existe
if ! id "$username" &>/dev/null; then
    echo "Erreur: L'utilisateur '$username' n'existe pas."
    exit 2
fi

# Traitement des options
while [[ $# -gt 0 ]]; do
    case $1 in
        --password)
            password="$2"
            shift 2
            ;;
        --gecos)
            gecos="$2"
            shift 2
            ;;
        --home)
            home_dir="$2"
            shift 2
            ;;
        --shell)
            shell="$2"
            shift 2
            ;;
        --expire)
            expire_date="$2"
            shift 2
            ;;
        --primary-group)
            primary_group="$2"
            shift 2
            ;;
        --secondary-groups)
            secondary_groups="$2"
            shift 2
            ;;
        *)
            echo "Option inconnue: $1"
            exit 1
            ;;
    esac
done

# Modifications
modifications_made=()

# Modifier le mot de passe
if [ -n "$password" ]; then
    if echo "$username:$password" | chpasswd; then
        chage -d 0 "$username"  # Force le changement au prochain login
        modifications_made+=("Mot de passe modifié")
    else
        echo "Erreur: Impossible de modifier le mot de passe"
        exit 3
    fi
fi

# Modifier le nom complet (GECOS)
if [ -n "$gecos" ]; then
    if usermod -c "$gecos" "$username"; then
        modifications_made+=("Nom complet modifié: $gecos")
    else
        echo "Erreur: Impossible de modifier le nom complet"
        exit 3
    fi
fi

# Modifier le répertoire personnel
if [ -n "$home_dir" ]; then
    if usermod -d "$home_dir" -m "$username"; then
        modifications_made+=("Répertoire personnel modifié: $home_dir")
    else
        echo "Erreur: Impossible de modifier le répertoire personnel"
        exit 3
    fi
fi

# Modifier le shell
if [ -n "$shell" ]; then
    if usermod -s "$shell" "$username"; then
        modifications_made+=("Shell modifié: $shell")
    else
        echo "Erreur: Impossible de modifier le shell"
        exit 3
    fi
fi

# Modifier la date d'expiration
if [ -n "$expire_date" ]; then
    if [ "$expire_date" = "none" ] || [ "$expire_date" = "never" ]; then
        expire_date=""
    fi
    if usermod -e "$expire_date" "$username"; then
        if [ -z "$expire_date" ]; then
            modifications_made+=("Date d'expiration supprimée")
        else
            modifications_made+=("Date d'expiration modifiée: $expire_date")
        fi
    else
        echo "Erreur: Impossible de modifier la date d'expiration"
        exit 3
    fi
fi

# Modifier le groupe principal
if [ -n "$primary_group" ]; then
    # Vérifier que le groupe existe
    if ! getent group "$primary_group" > /dev/null; then
        echo "Erreur: Le groupe '$primary_group' n'existe pas"
        exit 3
    fi
    if usermod -g "$primary_group" "$username"; then
        modifications_made+=("Groupe principal modifié: $primary_group")
    else
        echo "Erreur: Impossible de modifier le groupe principal"
        exit 3
    fi
fi

# Modifier les groupes secondaires
if [ -n "$secondary_groups" ]; then
    # Convertir les virgules en espaces pour usermod
    groups_formatted=$(echo "$secondary_groups" | tr ',' ' ')
    
    # Vérifier que tous les groupes existent
    for group in $groups_formatted; do
        if ! getent group "$group" > /dev/null; then
            echo "Erreur: Le groupe '$group' n'existe pas"
            exit 3
        fi
    done
    
    if usermod -G "$secondary_groups" "$username"; then
        modifications_made+=("Groupes secondaires modifiés: $secondary_groups")
    else
        echo "Erreur: Impossible de modifier les groupes secondaires"
        exit 3
    fi
fi

# Afficher le résumé
if [ ${#modifications_made[@]} -eq 0 ]; then
    echo "Aucune modification spécifiée pour l'utilisateur '$username'"
else
    echo "Modifications effectuées pour l'utilisateur '$username':"
    for modification in "${modifications_made[@]}"; do
        echo "  - $modification"
    done
fi

echo "Modification de l'utilisateur '$username' terminée avec succès."
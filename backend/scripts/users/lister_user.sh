#!/bin/bash

echo -e "Utilisateur\tNom complet\tShell\tRépertoire\tGroupe principal\tGroupes secondaires\tActif/Inactif\tDernière connexion"

while IFS=: read -r username x uid gid fullname home shell; do
    # Groupe principal
    main_group=$(getent group "$gid" | cut -d: -f1)
    # Groupes secondaires
    secondary_groups=$(id -nG "$username" | sed "s/$main_group//" | xargs)
    # Actif/Inactif (si le shell est /usr/sbin/nologin ou /bin/false, inactif)
    if [[ "$shell" == "/usr/sbin/nologin" || "$shell" == "/bin/false" ]]; then
        status="Inactif"
    else
        status="Actif"
    fi
    # Dernière connexion
    last_login=$(lastlog -u "$username" | awk 'NR==2 {print $4,$5,$6,$7}')
    if [[ -z "$last_login" ]]; then
        last_login="Jamais connecté"
    fi
    echo -e "$username\t$fullname\t$shell\t$home\t$main_group\t$secondary_groups\t$status\t$last_login"
done < /etc/passwd
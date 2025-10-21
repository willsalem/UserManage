#!/bin/bash
# Sortie JSON : [{"name": "docker", "members": 3}, ...]
awk -F: '{print $1,$4}' /etc/group | awk '{
    split($2, members, ","); 
    count = ($2 == "" ? 0 : length(members));
    printf "{\"name\": \"%s\", \"members\": %d}\n", $1, count
}' | jq -s .
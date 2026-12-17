package com.kazanova.utilisateur.dto;

import com.kazanova.utilisateur.entity.Role;

public record UtilisateurResponse(
        Long id,
        String nom,
        String prenom,
        String email,
        String telephone,
        Role role,
        Boolean actif,
        ProfilAgentResponse profilAgent
) {
}

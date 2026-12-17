package com.kazanova.utilisateur.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateProfilRequest(
        @NotBlank(message = "Le nom est obligatoire")
        String nom,

        @NotBlank(message = "Le prénom est obligatoire")
        String prenom,

        String telephone,

        // Champs optionnels pour un AGENT
        String agence,
        String numeroLicence,
        String biographie
) {
}

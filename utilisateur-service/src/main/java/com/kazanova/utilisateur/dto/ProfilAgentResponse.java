package com.kazanova.utilisateur.dto;

public record ProfilAgentResponse(
        Long id,
        String agence,
        String numeroLicence,
        String biographie,
        Double noteMoyenne
) {
}

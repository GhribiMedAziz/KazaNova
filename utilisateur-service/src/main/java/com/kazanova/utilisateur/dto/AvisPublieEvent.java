package com.kazanova.utilisateur.dto;

public record AvisPublieEvent(
        Long agentId,
        Double nouvelleNoteMoyenne,
        Long nombreAvis
) {
}

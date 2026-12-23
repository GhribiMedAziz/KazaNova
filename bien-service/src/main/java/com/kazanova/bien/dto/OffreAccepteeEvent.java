package com.kazanova.bien.dto;

public record OffreAccepteeEvent(
        Long offreId,
        Long bienId,
        Long clientId,
        Long agentId,
        Double montant
) {
}

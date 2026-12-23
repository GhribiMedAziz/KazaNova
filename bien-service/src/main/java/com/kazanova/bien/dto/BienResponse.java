package com.kazanova.bien.dto;

import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;

import java.time.LocalDateTime;
import java.util.List;

public record BienResponse(
        Long id,
        String titre,
        String description,
        TypeBien type,
        TypeTransaction typeTransaction,
        Double prix,
        String ville,
        String adresse,
        Double surface,
        Integer pieces,
        StatutBien statut,
        String motifRefus,
        Long agentId,
        LocalDateTime dateCreation,
        List<PhotoDto> photos
) {
}

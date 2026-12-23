package com.kazanova.bien.dto;

import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;

public record BienPublieEvent(
        Long bienId,
        String titre,
        String ville,
        TypeBien typeBien,
        TypeTransaction typeTransaction,
        Double prix,
        Long agentId
) {
}

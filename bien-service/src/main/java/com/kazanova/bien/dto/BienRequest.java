package com.kazanova.bien.dto;

import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;
import jakarta.validation.constraints.*;

import java.util.List;

public record BienRequest(
        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 160, message = "Le titre ne doit pas dépasser 160 caractères")
        String titre,

        @Size(max = 2500, message = "La description ne doit pas dépasser 2500 caractères")
        String description,

        @NotNull(message = "Le type de bien est obligatoire")
        TypeBien type,

        @NotNull(message = "Le type de transaction (VENTE ou LOCATION) est obligatoire")
        TypeTransaction typeTransaction,

        @NotNull(message = "Le prix est obligatoire")
        @Positive(message = "Le prix doit être supérieur à 0")
        Double prix,

        @NotBlank(message = "La ville est obligatoire")
        String ville,

        String adresse,

        @NotNull(message = "La surface est obligatoire")
        @Positive(message = "La surface doit être supérieure à 0")
        Double surface,

        @NotNull(message = "Le nombre de pièces est obligatoire")
        @Min(value = 0, message = "Le nombre de pièces doit être positif ou nul")
        Integer pieces,

        List<String> photoUrls
) {
}

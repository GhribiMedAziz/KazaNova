package com.kazanova.utilisateur.dto;

import com.kazanova.utilisateur.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Le nom est obligatoire")
        String nom,

        @NotBlank(message = "Le prénom est obligatoire")
        String prenom,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        String email,

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères")
        String motDePasse,

        String telephone,

        @NotNull(message = "Le rôle est obligatoire (CLIENT ou AGENT)")
        Role role,

        // Champs optionnels utilisés uniquement si role == AGENT
        String agence,
        String numeroLicence,
        String biographie
) {
}

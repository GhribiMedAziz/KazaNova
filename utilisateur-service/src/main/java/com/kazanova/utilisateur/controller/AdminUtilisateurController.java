package com.kazanova.utilisateur.controller;

import com.kazanova.utilisateur.dto.UtilisateurResponse;
import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.service.UtilisateurService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/utilisateurs")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Administration Utilisateurs", description = "Gestion des comptes réservée au rôle ADMIN")
public class AdminUtilisateurController {

    private final UtilisateurService utilisateurService;

    public AdminUtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @GetMapping
    @Operation(summary = "Lister tous les utilisateurs de la plateforme")
    public ResponseEntity<List<UtilisateurResponse>> listerTous() {
        return ResponseEntity.ok(utilisateurService.listerTous());
    }

    @PatchMapping("/{id}/statut")
    @Operation(summary = "Activer ou désactiver un compte utilisateur")
    public ResponseEntity<UtilisateurResponse> changerStatut(
            @PathVariable Long id,
            @RequestParam boolean actif
    ) {
        return ResponseEntity.ok(utilisateurService.changerStatut(id, actif));
    }

    @PatchMapping("/{id}/role")
    @Operation(summary = "Modifier le rôle d'un utilisateur")
    public ResponseEntity<UtilisateurResponse> changerRole(
            @PathVariable Long id,
            @RequestParam Role role
    ) {
        return ResponseEntity.ok(utilisateurService.changerRole(id, role));
    }
}

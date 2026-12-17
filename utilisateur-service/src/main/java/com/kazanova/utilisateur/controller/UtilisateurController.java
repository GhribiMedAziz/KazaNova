package com.kazanova.utilisateur.controller;

import com.kazanova.utilisateur.dto.UpdateProfilRequest;
import com.kazanova.utilisateur.dto.UtilisateurResponse;
import com.kazanova.utilisateur.service.UtilisateurService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@Tag(name = "Utilisateurs", description = "Profil personnel, consultation d'agents et appels inter-services")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    public UtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @GetMapping("/me")
    @Operation(summary = "Récupérer le profil de l'utilisateur connecté")
    public ResponseEntity<UtilisateurResponse> getMonProfil(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(utilisateurService.getById(userId));
    }

    @PutMapping("/me")
    @Operation(summary = "Modifier le profil de l'utilisateur connecté")
    public ResponseEntity<UtilisateurResponse> modifierMonProfil(
            Authentication authentication,
            @Valid @RequestBody UpdateProfilRequest request
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(utilisateurService.modifierProfil(userId, request));
    }

    @GetMapping("/agents")
    @Operation(summary = "Lister tous les agents immobiliers actifs")
    public ResponseEntity<List<UtilisateurResponse>> listerAgents() {
        return ResponseEntity.ok(utilisateurService.listerAgentsActifs());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un utilisateur par ID (utilisé aussi par OpenFeign)")
    public ResponseEntity<UtilisateurResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.getById(id));
    }
}

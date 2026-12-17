package com.kazanova.utilisateur.controller;

import com.kazanova.utilisateur.dto.AuthResponse;
import com.kazanova.utilisateur.dto.LoginRequest;
import com.kazanova.utilisateur.dto.RegisterRequest;
import com.kazanova.utilisateur.service.UtilisateurService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentification", description = "Inscription et connexion (JWT)")
public class AuthController {

    private final UtilisateurService utilisateurService;

    public AuthController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @PostMapping("/register")
    @Operation(summary = "Inscrire un nouvel utilisateur (CLIENT ou AGENT)")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(utilisateurService.inscrire(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Authentifier un utilisateur et récupérer un token JWT")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(utilisateurService.authentifier(request));
    }
}

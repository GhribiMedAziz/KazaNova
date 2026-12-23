package com.kazanova.bien.controller;

import com.kazanova.bien.dto.BienResponse;
import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.service.BienService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/biens")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Administration — Modération Biens", description = "Validation et refus des annonces réservés au rôle ADMIN")
public class AdminBienController {

    private final BienService bienService;

    public AdminBienController(BienService bienService) {
        this.bienService = bienService;
    }

    @GetMapping
    @Operation(summary = "Lister toutes les annonces (avec filtre optionnel par statut)")
    public ResponseEntity<List<BienResponse>> listerPourAdmin(@RequestParam(required = false) StatutBien statut) {
        return ResponseEntity.ok(bienService.listerPourAdmin(statut));
    }

    @PatchMapping("/{id}/valider")
    @Operation(summary = "Valider une annonce (passe en DISPONIBLE et publie l'événement RabbitMQ bien.publie)")
    public ResponseEntity<BienResponse> valider(@PathVariable Long id) {
        return ResponseEntity.ok(bienService.validerBien(id));
    }

    @PatchMapping("/{id}/refuser")
    @Operation(summary = "Refuser une annonce avec un motif optionnel")
    public ResponseEntity<BienResponse> refuser(
            @PathVariable Long id,
            @RequestParam(required = false) String motif
    ) {
        return ResponseEntity.ok(bienService.refuserBien(id, motif));
    }
}

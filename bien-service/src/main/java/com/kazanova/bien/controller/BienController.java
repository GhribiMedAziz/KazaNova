package com.kazanova.bien.controller;

import com.kazanova.bien.dto.BienRequest;
import com.kazanova.bien.dto.BienResponse;
import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;
import com.kazanova.bien.service.BienService;
import com.kazanova.bien.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/biens")
@Tag(name = "Biens Immobiliers", description = "Recherche publique, fiches biens et espace Agent")
public class BienController {

    private final BienService bienService;
    private final FileStorageService fileStorageService;

    public BienController(BienService bienService, FileStorageService fileStorageService) {
        this.bienService = bienService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    @Operation(summary = "Rechercher les annonces disponibles avec filtres multicritères et tri")
    public ResponseEntity<List<BienResponse>> rechercher(
            @RequestParam(required = false) TypeTransaction typeTransaction,
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) TypeBien type,
            @RequestParam(required = false) Double prixMin,
            @RequestParam(required = false) Double prixMax,
            @RequestParam(required = false) Double surfaceMin,
            @RequestParam(required = false) Integer piecesMin,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "recent") String sortBy
    ) {
        return ResponseEntity.ok(
                bienService.rechercherPublic(typeTransaction, ville, type, prixMin, prixMax, surfaceMin, piecesMin, q, sortBy)
        );
    }

    @GetMapping("/mes-biens")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Lister toutes les annonces publiées par l'agent connecté")
    public ResponseEntity<List<BienResponse>> mesBiens(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(bienService.listerMesBiens(userId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer le détail d'un bien par ID (utilisé aussi par OpenFeign)")
    public ResponseEntity<BienResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(bienService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Publier une nouvelle annonce (statut initial EN_ATTENTE de validation Admin)")
    public ResponseEntity<BienResponse> publier(@Valid @RequestBody BienRequest request, Authentication auth) {
        Long agentId = (Long) auth.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(bienService.publier(request, agentId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Modifier une annonce existante")
    public ResponseEntity<BienResponse> modifier(
            @PathVariable Long id,
            @Valid @RequestBody BienRequest request,
            Authentication auth
    ) {
        return ResponseEntity.ok(bienService.modifier(id, request, (Long) auth.getPrincipal(), isAdmin(auth)));
    }

    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Changer le statut d'une annonce (ex: EN_PAUSE, DISPONIBLE, VENDU, LOUE)")
    public ResponseEntity<BienResponse> changerStatut(
            @PathVariable Long id,
            @RequestParam StatutBien statut,
            Authentication auth
    ) {
        return ResponseEntity.ok(bienService.changerStatutParAgent(id, statut, (Long) auth.getPrincipal(), isAdmin(auth)));
    }

    @PostMapping("/{id}/photos")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Ajouter une photo par URL à une annonce")
    public ResponseEntity<BienResponse> ajouterPhotoUrl(
            @PathVariable Long id,
            @RequestParam String url,
            @RequestParam(defaultValue = "false") boolean principale,
            Authentication auth
    ) {
        return ResponseEntity.ok(bienService.ajouterPhotoUrl(id, url, principale, (Long) auth.getPrincipal(), isAdmin(auth)));
    }

    @PostMapping(value = "/{id}/photos/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Téléverser un fichier image pour une annonce")
    public ResponseEntity<BienResponse> uploaderPhoto(
            @PathVariable Long id,
            @RequestPart("file") MultipartFile file,
            @RequestParam(defaultValue = "false") boolean principale,
            Authentication auth
    ) {
        return ResponseEntity.ok(bienService.uploaderPhoto(id, file, principale, (Long) auth.getPrincipal(), isAdmin(auth)));
    }

    @GetMapping("/uploads/{filename:.+}")
    @Operation(summary = "Servir une photo téléversée")
    public ResponseEntity<Resource> servePhoto(@PathVariable String filename) {
        Resource resource = fileStorageService.loadAsResource(filename);
        MediaType contentType = filename.toLowerCase().endsWith(".png")
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(contentType).body(resource);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Supprimer une annonce")
    public ResponseEntity<Void> supprimer(@PathVariable Long id, Authentication auth) {
        bienService.supprimer(id, (Long) auth.getPrincipal(), isAdmin(auth));
        return ResponseEntity.noContent().build();
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}

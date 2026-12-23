package com.kazanova.bien.service;

import com.kazanova.bien.dto.BienRequest;
import com.kazanova.bien.dto.BienResponse;
import com.kazanova.bien.dto.PhotoDto;
import com.kazanova.bien.entity.Bien;
import com.kazanova.bien.entity.Photo;
import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;
import com.kazanova.bien.exception.ResourceNotFoundException;
import com.kazanova.bien.messaging.BienEventPublisher;
import com.kazanova.bien.repository.BienRepository;
import com.kazanova.bien.repository.BienSpecification;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BienService {

    private final BienRepository bienRepository;
    private final BienEventPublisher eventPublisher;
    private final FileStorageService fileStorageService;

    public BienService(
            BienRepository bienRepository,
            BienEventPublisher eventPublisher,
            FileStorageService fileStorageService
    ) {
        this.bienRepository = bienRepository;
        this.eventPublisher = eventPublisher;
        this.fileStorageService = fileStorageService;
    }

    public List<BienResponse> rechercherPublic(
            TypeTransaction typeTransaction,
            String ville,
            TypeBien type,
            Double prixMin,
            Double prixMax,
            Double surfaceMin,
            Integer piecesMin,
            String motCle,
            String sortBy
    ) {
        Sort sort = resolveSort(sortBy);
        var spec = BienSpecification.filtrerBiensPublics(
                typeTransaction, ville, type, prixMin, prixMax, surfaceMin, piecesMin, motCle
        );
        return bienRepository.findAll(spec, sort).stream()
                .map(this::toResponse)
                .toList();
    }

    public BienResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    public List<BienResponse> listerMesBiens(Long agentId) {
        return bienRepository.findByAgentIdOrderByDateCreationDesc(agentId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public BienResponse publier(BienRequest request, Long agentId) {
        Bien bien = new Bien();
        appliquerChamps(bien, request);
        bien.setAgentId(agentId);
        bien.setStatut(StatutBien.EN_ATTENTE);
        bien.setDateCreation(LocalDateTime.now());

        if (request.photoUrls() != null && !request.photoUrls().isEmpty()) {
            boolean first = true;
            for (String url : request.photoUrls()) {
                if (url != null && !url.isBlank()) {
                    bien.ajouterPhoto(new Photo(url.trim(), first));
                    first = false;
                }
            }
        }

        return toResponse(bienRepository.save(bien));
    }

    @Transactional
    public BienResponse modifier(Long id, BienRequest request, Long userId, boolean isAdmin) {
        Bien bien = findOrThrow(id);
        verifierProprietaire(bien, userId, isAdmin);

        appliquerChamps(bien, request);

        // Si un bien refusé est modifié par son agent, il repasse en attente de modération
        if (bien.getStatut() == StatutBien.REFUSE) {
            bien.setStatut(StatutBien.EN_ATTENTE);
            bien.setMotifRefus(null);
        }

        if (request.photoUrls() != null) {
            List<Photo> nouvelles = new ArrayList<>();
            boolean first = true;
            for (String url : request.photoUrls()) {
                if (url != null && !url.isBlank()) {
                    nouvelles.add(new Photo(url.trim(), first));
                    first = false;
                }
            }
            bien.remplacerPhotos(nouvelles);
        }

        return toResponse(bienRepository.save(bien));
    }

    @Transactional
    public BienResponse changerStatutParAgent(Long id, StatutBien nouveauStatut, Long userId, boolean isAdmin) {
        Bien bien = findOrThrow(id);
        verifierProprietaire(bien, userId, isAdmin);

        if (!isAdmin) {
            if (nouveauStatut == StatutBien.DISPONIBLE && bien.getStatut() != StatutBien.EN_PAUSE) {
                throw new IllegalArgumentException("Seul un administrateur peut valider une annonce en attente.");
            }
            if (nouveauStatut == StatutBien.REFUSE || nouveauStatut == StatutBien.EN_ATTENTE) {
                throw new IllegalArgumentException("Transition de statut non autorisée pour un agent.");
            }
        }

        bien.setStatut(nouveauStatut);
        return toResponse(bienRepository.save(bien));
    }

    @Transactional
    public BienResponse ajouterPhotoUrl(Long bienId, String url, boolean principale, Long userId, boolean isAdmin) {
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("L'URL de la photo est obligatoire.");
        }
        Bien bien = findOrThrow(bienId);
        verifierProprietaire(bien, userId, isAdmin);

        if (principale) {
            bien.getPhotos().forEach(p -> p.setPrincipale(false));
        }
        boolean isFirst = bien.getPhotos().isEmpty();
        bien.ajouterPhoto(new Photo(url.trim(), principale || isFirst));
        return toResponse(bienRepository.save(bien));
    }

    @Transactional
    public BienResponse uploaderPhoto(Long bienId, MultipartFile file, boolean principale, Long userId, boolean isAdmin) {
        Bien bien = findOrThrow(bienId);
        verifierProprietaire(bien, userId, isAdmin);

        String filename = fileStorageService.storeImage(file);
        String publicUrl = "/api/biens/uploads/" + filename;

        if (principale) {
            bien.getPhotos().forEach(p -> p.setPrincipale(false));
        }
        boolean isFirst = bien.getPhotos().isEmpty();
        bien.ajouterPhoto(new Photo(publicUrl, principale || isFirst));
        return toResponse(bienRepository.save(bien));
    }

    @Transactional
    public void supprimer(Long id, Long userId, boolean isAdmin) {
        Bien bien = findOrThrow(id);
        verifierProprietaire(bien, userId, isAdmin);
        bienRepository.delete(bien);
    }

    // =========================================================================
    // MODÉRATION ADMIN
    // =========================================================================
    public List<BienResponse> listerPourAdmin(StatutBien statut) {
        List<Bien> biens = statut != null
                ? bienRepository.findByStatutOrderByDateCreationDesc(statut)
                : bienRepository.findAllByOrderByDateCreationDesc();
        return biens.stream().map(this::toResponse).toList();
    }

    @Transactional
    public BienResponse validerBien(Long id) {
        Bien bien = findOrThrow(id);
        bien.setStatut(StatutBien.DISPONIBLE);
        bien.setMotifRefus(null);
        Bien saved = bienRepository.save(bien);
        eventPublisher.publierBienPublie(saved);
        return toResponse(saved);
    }

    @Transactional
    public BienResponse refuserBien(Long id, String motif) {
        Bien bien = findOrThrow(id);
        bien.setStatut(StatutBien.REFUSE);
        bien.setMotifRefus(motif != null && !motif.isBlank() ? motif.trim() : "Annonce non conforme aux critères KazaNova.");
        return toResponse(bienRepository.save(bien));
    }

    // =========================================================================
    // SYNCHRONISATION RABBITMQ (OffreAcceptee -> RESERVE)
    // =========================================================================
    @Transactional
    public void reserverSuiteOffreAcceptee(Long bienId) {
        if (bienId == null) {
            return;
        }
        bienRepository.findById(bienId).ifPresent(bien -> {
            bien.setStatut(StatutBien.RESERVE);
            bienRepository.save(bien);
        });
    }

    private void appliquerChamps(Bien bien, BienRequest req) {
        bien.setTitre(req.titre().trim());
        bien.setDescription(req.description() != null ? req.description().trim() : null);
        bien.setType(req.type());
        bien.setTypeTransaction(req.typeTransaction());
        bien.setPrix(req.prix());
        bien.setVille(req.ville().trim());
        bien.setAdresse(req.adresse() != null ? req.adresse().trim() : null);
        bien.setSurface(req.surface());
        bien.setPieces(req.pieces());
    }

    private void verifierProprietaire(Bien bien, Long userId, boolean isAdmin) {
        if (!isAdmin && !bien.getAgentId().equals(userId)) {
            throw new AccessDeniedException("Vous ne pouvez modifier que vos propres annonces.");
        }
    }

    private Sort resolveSort(String sortBy) {
        if (sortBy == null) {
            return Sort.by(Sort.Direction.DESC, "dateCreation");
        }
        return switch (sortBy) {
            case "prixAsc" -> Sort.by(Sort.Direction.ASC, "prix");
            case "prixDesc" -> Sort.by(Sort.Direction.DESC, "prix");
            case "surfaceDesc" -> Sort.by(Sort.Direction.DESC, "surface");
            default -> Sort.by(Sort.Direction.DESC, "dateCreation");
        };
    }

    private Bien findOrThrow(Long id) {
        return bienRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bien introuvable avec l'id : " + id));
    }

    private BienResponse toResponse(Bien b) {
        List<PhotoDto> photoDtos = b.getPhotos().stream()
                .map(p -> new PhotoDto(p.getId(), p.getUrl(), p.getPrincipale()))
                .toList();
        return new BienResponse(
                b.getId(),
                b.getTitre(),
                b.getDescription(),
                b.getType(),
                b.getTypeTransaction(),
                b.getPrix(),
                b.getVille(),
                b.getAdresse(),
                b.getSurface(),
                b.getPieces(),
                b.getStatut(),
                b.getMotifRefus(),
                b.getAgentId(),
                b.getDateCreation(),
                photoDtos
        );
    }
}

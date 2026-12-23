package com.kazanova.bien.service;

import com.kazanova.bien.dto.BienRequest;
import com.kazanova.bien.dto.BienResponse;
import com.kazanova.bien.entity.Bien;
import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;
import com.kazanova.bien.messaging.BienEventPublisher;
import com.kazanova.bien.repository.BienRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BienServiceTest {

    @Mock
    private BienRepository bienRepository;

    @Mock
    private BienEventPublisher eventPublisher;

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private BienService bienService;

    @Test
    void publier_devraitCreerBienEnAttenteAvecPhotoPrincipale() {
        BienRequest req = new BienRequest(
                "Villa contemporaine avec piscine",
                "Superbe villa lumineuse",
                TypeBien.VILLA,
                TypeTransaction.VENTE,
                1650000.0,
                "Hammamet",
                "Yasmine Hammamet",
                320.0,
                5,
                List.of("https://example.com/p1.jpg", "https://example.com/p2.jpg")
        );

        when(bienRepository.save(any(Bien.class))).thenAnswer(inv -> {
            Bien b = inv.getArgument(0);
            b.setId(1L);
            return b;
        });

        BienResponse response = bienService.publier(req, 10L);

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.statut()).isEqualTo(StatutBien.EN_ATTENTE);
        assertThat(response.agentId()).isEqualTo(10L);
        assertThat(response.photos()).hasSize(2);
        assertThat(response.photos().get(0).principale()).isTrue();
        assertThat(response.photos().get(1).principale()).isFalse();
    }

    @Test
    void modifier_parAutreAgent_devraitLeverAccessDeniedException() {
        Bien existant = creerBien(2L, 10L, StatutBien.DISPONIBLE);
        when(bienRepository.findById(2L)).thenReturn(Optional.of(existant));

        BienRequest req = new BienRequest(
                "Nouveau titre", "Desc", TypeBien.APPARTEMENT, TypeTransaction.LOCATION,
                2500.0, "Tunis", "Lac 2", 120.0, 3, null
        );

        assertThatThrownBy(() -> bienService.modifier(2L, req, 99L, false))
                .isInstanceOf(AccessDeniedException.class);
        verify(bienRepository, never()).save(any());
    }

    @Test
    void modifier_bienRefuse_devraitRepasserEnAttenteEtEffacerMotif() {
        Bien refuse = creerBien(3L, 10L, StatutBien.REFUSE);
        refuse.setMotifRefus("Photos manquantes");
        when(bienRepository.findById(3L)).thenReturn(Optional.of(refuse));
        when(bienRepository.save(any(Bien.class))).thenAnswer(inv -> inv.getArgument(0));

        BienRequest req = new BienRequest(
                "Appartement rénové", "Description complète", TypeBien.APPARTEMENT, TypeTransaction.VENTE,
                420000.0, "Tunis", "Ennasr", 140.0, 4, List.of("https://example.com/photo.jpg")
        );

        BienResponse updated = bienService.modifier(3L, req, 10L, false);

        assertThat(updated.statut()).isEqualTo(StatutBien.EN_ATTENTE);
        assertThat(updated.motifRefus()).isNull();
    }

    @Test
    void changerStatutParAgent_validerSoiMeme_devraitEtreInterdit() {
        Bien enAttente = creerBien(4L, 10L, StatutBien.EN_ATTENTE);
        when(bienRepository.findById(4L)).thenReturn(Optional.of(enAttente));

        assertThatThrownBy(() -> bienService.changerStatutParAgent(4L, StatutBien.DISPONIBLE, 10L, false))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void changerStatutParAgent_mettreEnPauseEtReactiver_devraitReussir() {
        Bien bien = creerBien(5L, 10L, StatutBien.DISPONIBLE);
        when(bienRepository.findById(5L)).thenReturn(Optional.of(bien));
        when(bienRepository.save(any(Bien.class))).thenAnswer(inv -> inv.getArgument(0));

        BienResponse pause = bienService.changerStatutParAgent(5L, StatutBien.EN_PAUSE, 10L, false);
        assertThat(pause.statut()).isEqualTo(StatutBien.EN_PAUSE);

        BienResponse reactivated = bienService.changerStatutParAgent(5L, StatutBien.DISPONIBLE, 10L, false);
        assertThat(reactivated.statut()).isEqualTo(StatutBien.DISPONIBLE);
    }

    @Test
    void validerBien_parAdmin_devraitPasserDisponibleEtPublierEvenementRabbitMQ() {
        Bien bien = creerBien(6L, 10L, StatutBien.EN_ATTENTE);
        when(bienRepository.findById(6L)).thenReturn(Optional.of(bien));
        when(bienRepository.save(any(Bien.class))).thenAnswer(inv -> inv.getArgument(0));

        BienResponse validated = bienService.validerBien(6L);

        assertThat(validated.statut()).isEqualTo(StatutBien.DISPONIBLE);
        verify(eventPublisher).publierBienPublie(bien);
    }

    @Test
    void refuserBien_parAdmin_devraitDefinirStatutRefuseEtMotif() {
        Bien bien = creerBien(7L, 10L, StatutBien.EN_ATTENTE);
        when(bienRepository.findById(7L)).thenReturn(Optional.of(bien));
        when(bienRepository.save(any(Bien.class))).thenAnswer(inv -> inv.getArgument(0));

        BienResponse refused = bienService.refuserBien(7L, "Prix incohérent");

        assertThat(refused.statut()).isEqualTo(StatutBien.REFUSE);
        assertThat(refused.motifRefus()).isEqualTo("Prix incohérent");
        verify(eventPublisher, never()).publierBienPublie(any());
    }

    @Test
    void reserverSuiteOffreAcceptee_devraitPasserStatutReserve() {
        Bien bien = creerBien(8L, 10L, StatutBien.DISPONIBLE);
        when(bienRepository.findById(8L)).thenReturn(Optional.of(bien));

        bienService.reserverSuiteOffreAcceptee(8L);

        assertThat(bien.getStatut()).isEqualTo(StatutBien.RESERVE);
        verify(bienRepository).save(bien);
    }

    private Bien creerBien(Long id, Long agentId, StatutBien statut) {
        Bien b = new Bien();
        b.setId(id);
        b.setTitre("Villa Test");
        b.setType(TypeBien.VILLA);
        b.setTypeTransaction(TypeTransaction.VENTE);
        b.setPrix(950000.0);
        b.setVille("La Marsa");
        b.setSurface(250.0);
        b.setPieces(4);
        b.setAgentId(agentId);
        b.setStatut(statut);
        return b;
    }
}

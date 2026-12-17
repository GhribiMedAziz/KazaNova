package com.kazanova.utilisateur.service;

import com.kazanova.utilisateur.dto.AuthResponse;
import com.kazanova.utilisateur.dto.LoginRequest;
import com.kazanova.utilisateur.dto.RegisterRequest;
import com.kazanova.utilisateur.dto.UtilisateurResponse;
import com.kazanova.utilisateur.entity.ProfilAgent;
import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.entity.Utilisateur;
import com.kazanova.utilisateur.exception.DuplicateEmailException;
import com.kazanova.utilisateur.repository.ProfilAgentRepository;
import com.kazanova.utilisateur.repository.UtilisateurRepository;
import com.kazanova.utilisateur.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UtilisateurServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private ProfilAgentRepository profilAgentRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UtilisateurService utilisateurService;

    @Test
    void inscrire_clientValide_devraitHacherMotDePasseEtRetournerJwt() {
        RegisterRequest req = new RegisterRequest(
                "Ben Ali", "Sami", "Sami@Kazanova.tn", "Secret123",
                "+216 20 111 222", Role.CLIENT, null, null, null
        );

        when(utilisateurRepository.existsByEmail("sami@kazanova.tn")).thenReturn(false);
        when(passwordEncoder.encode("Secret123")).thenReturn("$2a$10$hashed");
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(inv -> {
            Utilisateur u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(any(Utilisateur.class))).thenReturn("jwt-token-client");

        AuthResponse response = utilisateurService.inscrire(req);

        assertThat(response.token()).isEqualTo("jwt-token-client");
        assertThat(response.type()).isEqualTo("Bearer");
        assertThat(response.utilisateur().email()).isEqualTo("sami@kazanova.tn");
        assertThat(response.utilisateur().role()).isEqualTo(Role.CLIENT);
        assertThat(response.utilisateur().profilAgent()).isNull();
        verify(passwordEncoder).encode("Secret123");
    }

    @Test
    void inscrire_agentValide_devraitCreerProfilAgentAvecNoteInitialeZero() {
        RegisterRequest req = new RegisterRequest(
                "Ghribi", "Med Aziz", "aziz@kazanova.tn", "Secret123",
                "+216 94 452 454", Role.AGENT, "KazaNova Tunis", "KN-2026-01", "Expert villas"
        );

        when(utilisateurRepository.existsByEmail("aziz@kazanova.tn")).thenReturn(false);
        when(passwordEncoder.encode("Secret123")).thenReturn("$2a$10$hashed");
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(inv -> {
            Utilisateur u = inv.getArgument(0);
            u.setId(2L);
            return u;
        });
        when(jwtService.generateToken(any(Utilisateur.class))).thenReturn("jwt-token-agent");

        AuthResponse response = utilisateurService.inscrire(req);

        assertThat(response.utilisateur().role()).isEqualTo(Role.AGENT);
        assertThat(response.utilisateur().profilAgent()).isNotNull();
        assertThat(response.utilisateur().profilAgent().agence()).isEqualTo("KazaNova Tunis");
        assertThat(response.utilisateur().profilAgent().numeroLicence()).isEqualTo("KN-2026-01");
        assertThat(response.utilisateur().profilAgent().noteMoyenne()).isEqualTo(0.0);
    }

    @Test
    void inscrire_emailDejaUtilise_devraitLeverDuplicateEmailException() {
        RegisterRequest req = new RegisterRequest(
                "Test", "User", "deja@kazanova.tn", "Secret123",
                null, Role.CLIENT, null, null, null
        );
        when(utilisateurRepository.existsByEmail("deja@kazanova.tn")).thenReturn(true);

        assertThatThrownBy(() -> utilisateurService.inscrire(req))
                .isInstanceOf(DuplicateEmailException.class);
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void inscrire_roleAdmin_devraitLeverIllegalArgumentException() {
        RegisterRequest req = new RegisterRequest(
                "Hack", "Admin", "hack@kazanova.tn", "Secret123",
                null, Role.ADMIN, null, null, null
        );
        when(utilisateurRepository.existsByEmail("hack@kazanova.tn")).thenReturn(false);

        assertThatThrownBy(() -> utilisateurService.inscrire(req))
                .isInstanceOf(IllegalArgumentException.class);
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void authentifier_identifiantsValides_devraitRetournerToken() {
        Utilisateur user = new Utilisateur();
        user.setId(5L);
        user.setNom("Admin");
        user.setPrenom("KazaNova");
        user.setEmail("admin@kazanova.tn");
        user.setMotDePasseHash("$2a$10$hashed");
        user.setRole(Role.ADMIN);
        user.setActif(true);

        when(utilisateurRepository.findByEmail("admin@kazanova.tn")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Admin123!", "$2a$10$hashed")).thenReturn(true);
        when(jwtService.generateToken(user)).thenReturn("jwt-admin");

        AuthResponse response = utilisateurService.authentifier(new LoginRequest("admin@kazanova.tn", "Admin123!"));

        assertThat(response.token()).isEqualTo("jwt-admin");
        assertThat(response.utilisateur().role()).isEqualTo(Role.ADMIN);
    }

    @Test
    void authentifier_compteDesactive_devraitLeverDisabledException() {
        Utilisateur user = new Utilisateur();
        user.setEmail("bloque@kazanova.tn");
        user.setMotDePasseHash("$2a$10$hashed");
        user.setActif(false);

        when(utilisateurRepository.findByEmail("bloque@kazanova.tn")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> utilisateurService.authentifier(new LoginRequest("bloque@kazanova.tn", "pass")))
                .isInstanceOf(DisabledException.class);
    }

    @Test
    void authentifier_mauvaisMotDePasse_devraitLeverBadCredentialsException() {
        Utilisateur user = new Utilisateur();
        user.setEmail("client@kazanova.tn");
        user.setMotDePasseHash("$2a$10$hashed");
        user.setActif(true);

        when(utilisateurRepository.findByEmail("client@kazanova.tn")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("mauvais", "$2a$10$hashed")).thenReturn(false);

        assertThatThrownBy(() -> utilisateurService.authentifier(new LoginRequest("client@kazanova.tn", "mauvais")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void mettreAJourNoteAgent_devraitSauvegarderNouvelleMoyenne() {
        ProfilAgent profil = new ProfilAgent();
        profil.setId(10L);
        profil.setNoteMoyenne(3.5);

        when(profilAgentRepository.findByUtilisateurId(2L)).thenReturn(Optional.of(profil));

        utilisateurService.mettreAJourNoteAgent(2L, 4.8);

        assertThat(profil.getNoteMoyenne()).isEqualTo(4.8);
        verify(profilAgentRepository).save(profil);
    }

    @Test
    void changerRole_versAgent_devraitInitialiserProfilAgentSiAbsent() {
        Utilisateur client = new Utilisateur();
        client.setId(7L);
        client.setNom("Ali");
        client.setPrenom("Youssef");
        client.setEmail("youssef@kazanova.tn");
        client.setRole(Role.CLIENT);
        client.setActif(true);

        when(utilisateurRepository.findById(7L)).thenReturn(Optional.of(client));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(inv -> inv.getArgument(0));

        UtilisateurResponse updated = utilisateurService.changerRole(7L, Role.AGENT);

        assertThat(updated.role()).isEqualTo(Role.AGENT);
        assertThat(updated.profilAgent()).isNotNull();
        assertThat(updated.profilAgent().noteMoyenne()).isEqualTo(0.0);
    }
}

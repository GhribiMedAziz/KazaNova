package com.kazanova.utilisateur.service;

import com.kazanova.utilisateur.dto.*;
import com.kazanova.utilisateur.entity.ProfilAgent;
import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.entity.Utilisateur;
import com.kazanova.utilisateur.exception.DuplicateEmailException;
import com.kazanova.utilisateur.exception.ResourceNotFoundException;
import com.kazanova.utilisateur.repository.ProfilAgentRepository;
import com.kazanova.utilisateur.repository.UtilisateurRepository;
import com.kazanova.utilisateur.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final ProfilAgentRepository profilAgentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UtilisateurService(
            UtilisateurRepository utilisateurRepository,
            ProfilAgentRepository profilAgentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.profilAgentRepository = profilAgentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse inscrire(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (utilisateurRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateEmailException("Un compte existe déjà avec l'email : " + normalizedEmail);
        }
        if (request.role() == Role.ADMIN) {
            throw new IllegalArgumentException("L'auto-inscription avec le rôle ADMIN n'est pas autorisée.");
        }

        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setNom(request.nom().trim());
        utilisateur.setPrenom(request.prenom().trim());
        utilisateur.setEmail(normalizedEmail);
        utilisateur.setMotDePasseHash(passwordEncoder.encode(request.motDePasse()));
        utilisateur.setTelephone(request.telephone());
        utilisateur.setRole(request.role());
        utilisateur.setActif(true);

        if (request.role() == Role.AGENT) {
            ProfilAgent profilAgent = new ProfilAgent();
            profilAgent.setAgence(request.agence());
            profilAgent.setNumeroLicence(request.numeroLicence());
            profilAgent.setBiographie(request.biographie());
            profilAgent.setNoteMoyenne(0.0);
            utilisateur.setProfilAgent(profilAgent);
        }

        Utilisateur saved = utilisateurRepository.save(utilisateur);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, toResponse(saved));
    }

    public AuthResponse authentifier(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Utilisateur utilisateur = utilisateurRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Email ou mot de passe incorrect"));

        if (!Boolean.TRUE.equals(utilisateur.getActif())) {
            throw new DisabledException("Ce compte est désactivé. Veuillez contacter l'administrateur.");
        }
        if (!passwordEncoder.matches(request.motDePasse(), utilisateur.getMotDePasseHash())) {
            throw new BadCredentialsException("Email ou mot de passe incorrect");
        }

        String token = jwtService.generateToken(utilisateur);
        return new AuthResponse(token, toResponse(utilisateur));
    }

    public UtilisateurResponse getById(Long id) {
        Utilisateur utilisateur = findOrThrow(id);
        return toResponse(utilisateur);
    }

    @Transactional
    public UtilisateurResponse modifierProfil(Long userId, UpdateProfilRequest request) {
        Utilisateur utilisateur = findOrThrow(userId);
        utilisateur.setNom(request.nom().trim());
        utilisateur.setPrenom(request.prenom().trim());
        utilisateur.setTelephone(request.telephone());

        if (utilisateur.getRole() == Role.AGENT) {
            ProfilAgent profil = utilisateur.getProfilAgent();
            if (profil == null) {
                profil = new ProfilAgent();
                profil.setNoteMoyenne(0.0);
                utilisateur.setProfilAgent(profil);
            }
            if (request.agence() != null) profil.setAgence(request.agence());
            if (request.numeroLicence() != null) profil.setNumeroLicence(request.numeroLicence());
            if (request.biographie() != null) profil.setBiographie(request.biographie());
        }

        return toResponse(utilisateurRepository.save(utilisateur));
    }

    public List<UtilisateurResponse> listerAgentsActifs() {
        return utilisateurRepository.findByRoleAndActifTrue(Role.AGENT)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<UtilisateurResponse> listerTous() {
        return utilisateurRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UtilisateurResponse changerStatut(Long id, boolean actif) {
        Utilisateur utilisateur = findOrThrow(id);
        utilisateur.setActif(actif);
        return toResponse(utilisateurRepository.save(utilisateur));
    }

    @Transactional
    public UtilisateurResponse changerRole(Long id, Role role) {
        Utilisateur utilisateur = findOrThrow(id);
        utilisateur.setRole(role);
        if (role == Role.AGENT && utilisateur.getProfilAgent() == null) {
            ProfilAgent profil = new ProfilAgent();
            profil.setNoteMoyenne(0.0);
            utilisateur.setProfilAgent(profil);
        }
        return toResponse(utilisateurRepository.save(utilisateur));
    }

    @Transactional
    public void mettreAJourNoteAgent(Long agentId, Double nouvelleNoteMoyenne) {
        if (agentId == null || nouvelleNoteMoyenne == null) {
            return;
        }
        profilAgentRepository.findByUtilisateurId(agentId).ifPresent(profil -> {
            profil.setNoteMoyenne(nouvelleNoteMoyenne);
            profilAgentRepository.save(profil);
        });
    }

    private Utilisateur findOrThrow(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'id : " + id));
    }

    private UtilisateurResponse toResponse(Utilisateur u) {
        ProfilAgentResponse profilResponse = null;
        if (u.getProfilAgent() != null) {
            ProfilAgent p = u.getProfilAgent();
            profilResponse = new ProfilAgentResponse(
                    p.getId(),
                    p.getAgence(),
                    p.getNumeroLicence(),
                    p.getBiographie(),
                    p.getNoteMoyenne()
            );
        }
        return new UtilisateurResponse(
                u.getId(),
                u.getNom(),
                u.getPrenom(),
                u.getEmail(),
                u.getTelephone(),
                u.getRole(),
                u.getActif(),
                profilResponse
        );
    }
}

package com.kazanova.utilisateur.repository;

import com.kazanova.utilisateur.entity.ProfilAgent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProfilAgentRepository extends JpaRepository<ProfilAgent, Long> {
    Optional<ProfilAgent> findByUtilisateurId(Long utilisateurId);
}

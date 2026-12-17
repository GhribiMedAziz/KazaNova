package com.kazanova.utilisateur.repository;

import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Utilisateur> findByRoleAndActifTrue(Role role);
}

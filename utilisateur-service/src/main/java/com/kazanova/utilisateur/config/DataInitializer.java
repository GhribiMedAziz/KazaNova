package com.kazanova.utilisateur.config;

import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.entity.Utilisateur;
import com.kazanova.utilisateur.repository.UtilisateurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner initDefaultAdmin(UtilisateurRepository utilisateurRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = "admin@kazanova.tn";
            if (!utilisateurRepository.existsByEmail(adminEmail)) {
                Utilisateur admin = new Utilisateur();
                admin.setNom("Admin");
                admin.setPrenom("Kazanova");
                admin.setEmail(adminEmail);
                admin.setMotDePasseHash(passwordEncoder.encode("Admin123!"));
                admin.setTelephone("+216 71 000 000");
                admin.setRole(Role.ADMIN);
                admin.setActif(true);
                utilisateurRepository.save(admin);
                log.info("Compte ADMIN par défaut initialisé : {} / Admin123!", adminEmail);
            }
        };
    }
}

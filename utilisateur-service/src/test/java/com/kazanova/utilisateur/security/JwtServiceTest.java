package com.kazanova.utilisateur.security;

import com.kazanova.utilisateur.entity.Role;
import com.kazanova.utilisateur.entity.Utilisateur;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        String secret = "KazanovaTestSecretKeyForJwtSigningMustBeAtLeast256BitsLong2026!";
        jwtService = new JwtService(secret, 3600000L);
    }

    @Test
    void generateToken_devraitContenirLesClaimsAttendusEtEtreValide() {
        Utilisateur user = new Utilisateur();
        user.setId(42L);
        user.setNom("Ghribi");
        user.setPrenom("Med Aziz");
        user.setEmail("aziz@kazanova.tn");
        user.setRole(Role.AGENT);

        String token = jwtService.generateToken(user);

        assertThat(token).isNotBlank();
        assertThat(jwtService.isValid(token)).isTrue();

        Claims claims = jwtService.parseClaims(token);
        assertThat(claims.getSubject()).isEqualTo("aziz@kazanova.tn");
        assertThat(claims.get("userId", Long.class)).isEqualTo(42L);
        assertThat(claims.get("role", String.class)).isEqualTo("AGENT");
        assertThat(claims.get("nom", String.class)).isEqualTo("Ghribi");
        assertThat(claims.get("prenom", String.class)).isEqualTo("Med Aziz");
    }

    @Test
    void isValid_devraitRetournerFalsePourTokenInvalideOuFalsifie() {
        assertThat(jwtService.isValid("token.invalide.test")).isFalse();
        assertThat(jwtService.isValid("")).isFalse();
    }
}

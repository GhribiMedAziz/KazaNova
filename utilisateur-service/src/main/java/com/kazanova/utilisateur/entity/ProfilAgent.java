package com.kazanova.utilisateur.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "profils_agents")
public class ProfilAgent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 120)
    private String agence;

    @Column(name = "numero_licence", length = 80)
    private String numeroLicence;

    @Column(length = 1000)
    private String biographie;

    @Column(name = "note_moyenne", nullable = false)
    private Double noteMoyenne = 0.0;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id", nullable = false, unique = true)
    private Utilisateur utilisateur;

    public ProfilAgent() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAgence() { return agence; }
    public void setAgence(String agence) { this.agence = agence; }

    public String getNumeroLicence() { return numeroLicence; }
    public void setNumeroLicence(String numeroLicence) { this.numeroLicence = numeroLicence; }

    public String getBiographie() { return biographie; }
    public void setBiographie(String biographie) { this.biographie = biographie; }

    public Double getNoteMoyenne() { return noteMoyenne; }
    public void setNoteMoyenne(Double noteMoyenne) { this.noteMoyenne = noteMoyenne; }

    public Utilisateur getUtilisateur() { return utilisateur; }
    public void setUtilisateur(Utilisateur utilisateur) { this.utilisateur = utilisateur; }
}

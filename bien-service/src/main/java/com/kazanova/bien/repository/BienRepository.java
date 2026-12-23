package com.kazanova.bien.repository;

import com.kazanova.bien.entity.Bien;
import com.kazanova.bien.entity.StatutBien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface BienRepository extends JpaRepository<Bien, Long>, JpaSpecificationExecutor<Bien> {
    List<Bien> findByAgentIdOrderByDateCreationDesc(Long agentId);
    List<Bien> findByStatutOrderByDateCreationDesc(StatutBien statut);
    List<Bien> findAllByOrderByDateCreationDesc();
}

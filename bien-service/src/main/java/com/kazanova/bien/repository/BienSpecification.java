package com.kazanova.bien.repository;

import com.kazanova.bien.entity.Bien;
import com.kazanova.bien.entity.StatutBien;
import com.kazanova.bien.entity.TypeBien;
import com.kazanova.bien.entity.TypeTransaction;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class BienSpecification {

    private BienSpecification() {
    }

    public static Specification<Bien> filtrerBiensPublics(
            TypeTransaction typeTransaction,
            String ville,
            TypeBien type,
            Double prixMin,
            Double prixMax,
            Double surfaceMin,
            Integer piecesMin,
            String motCle
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("statut"), StatutBien.DISPONIBLE));

            if (typeTransaction != null) {
                predicates.add(cb.equal(root.get("typeTransaction"), typeTransaction));
            }
            if (ville != null && !ville.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("ville")), "%" + ville.trim().toLowerCase() + "%"));
            }
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (prixMin != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("prix"), prixMin));
            }
            if (prixMax != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("prix"), prixMax));
            }
            if (surfaceMin != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("surface"), surfaceMin));
            }
            if (piecesMin != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("pieces"), piecesMin));
            }
            if (motCle != null && !motCle.isBlank()) {
                String pattern = "%" + motCle.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("titre")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("ville")), pattern),
                        cb.like(cb.lower(root.get("adresse")), pattern)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}

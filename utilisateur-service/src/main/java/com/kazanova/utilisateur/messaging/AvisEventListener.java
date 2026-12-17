package com.kazanova.utilisateur.messaging;

import com.kazanova.utilisateur.dto.AvisPublieEvent;
import com.kazanova.utilisateur.service.UtilisateurService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class AvisEventListener {

    private static final Logger log = LoggerFactory.getLogger(AvisEventListener.class);

    private final UtilisateurService utilisateurService;

    public AvisEventListener(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @RabbitListener(queues = "${kazanova.rabbitmq.avis-queue}")
    public void onAvisPublie(AvisPublieEvent event) {
        log.info("Événement RabbitMQ reçu (avis.publie) pour agentId={}, noteMoyenne={}",
                event.agentId(), event.nouvelleNoteMoyenne());
        utilisateurService.mettreAJourNoteAgent(event.agentId(), event.nouvelleNoteMoyenne());
    }
}

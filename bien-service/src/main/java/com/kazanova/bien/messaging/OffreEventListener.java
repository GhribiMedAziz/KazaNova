package com.kazanova.bien.messaging;

import com.kazanova.bien.dto.OffreAccepteeEvent;
import com.kazanova.bien.service.BienService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OffreEventListener {

    private static final Logger log = LoggerFactory.getLogger(OffreEventListener.class);

    private final BienService bienService;

    public OffreEventListener(BienService bienService) {
        this.bienService = bienService;
    }

    @RabbitListener(queues = "${kazanova.rabbitmq.offre-acceptee-queue}")
    public void onOffreAcceptee(OffreAccepteeEvent event) {
        log.info("Événement RabbitMQ reçu (offre.acceptee) pour bienId={}, offreId={}", event.bienId(), event.offreId());
        bienService.reserverSuiteOffreAcceptee(event.bienId());
    }
}

package com.kazanova.bien.messaging;

import com.kazanova.bien.dto.BienPublieEvent;
import com.kazanova.bien.entity.Bien;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class BienEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(BienEventPublisher.class);

    private final RabbitTemplate rabbitTemplate;
    private final String exchange;
    private final String routingKey;

    public BienEventPublisher(
            RabbitTemplate rabbitTemplate,
            @Value("${kazanova.rabbitmq.exchange}") String exchange,
            @Value("${kazanova.rabbitmq.bien-publie-routing-key}") String routingKey
    ) {
        this.rabbitTemplate = rabbitTemplate;
        this.exchange = exchange;
        this.routingKey = routingKey;
    }

    public void publierBienPublie(Bien bien) {
        BienPublieEvent event = new BienPublieEvent(
                bien.getId(),
                bien.getTitre(),
                bien.getVille(),
                bien.getType(),
                bien.getTypeTransaction(),
                bien.getPrix(),
                bien.getAgentId()
        );
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, event);
            log.info("Événement RabbitMQ publié ({}) pour bienId={}", routingKey, bien.getId());
        } catch (Exception ex) {
            log.warn("Impossible de publier l'événement {} pour bienId={} : {}", routingKey, bien.getId(), ex.getMessage());
        }
    }
}

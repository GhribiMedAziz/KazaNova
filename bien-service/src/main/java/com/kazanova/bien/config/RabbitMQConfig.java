package com.kazanova.bien.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    @Value("${kazanova.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${kazanova.rabbitmq.offre-acceptee-queue}")
    private String offreAccepteeQueueName;

    @Value("${kazanova.rabbitmq.offre-acceptee-routing-key}")
    private String offreAccepteeRoutingKey;

    @Bean
    public TopicExchange kazanovaExchange() {
        return new TopicExchange(exchangeName);
    }

    @Bean
    public Queue offreAccepteeQueue() {
        return new Queue(offreAccepteeQueueName, true);
    }

    @Bean
    public Binding offreAccepteeBinding(Queue offreAccepteeQueue, TopicExchange kazanovaExchange) {
        return BindingBuilder.bind(offreAccepteeQueue).to(kazanovaExchange).with(offreAccepteeRoutingKey);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}

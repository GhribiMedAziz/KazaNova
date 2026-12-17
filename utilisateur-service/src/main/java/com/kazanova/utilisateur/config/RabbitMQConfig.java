package com.kazanova.utilisateur.config;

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

    @Value("${kazanova.rabbitmq.avis-queue}")
    private String avisQueueName;

    @Value("${kazanova.rabbitmq.avis-routing-key}")
    private String avisRoutingKey;

    @Bean
    public TopicExchange kazanovaExchange() {
        return new TopicExchange(exchangeName);
    }

    @Bean
    public Queue avisQueue() {
        return new Queue(avisQueueName, true);
    }

    @Bean
    public Binding avisBinding(Queue avisQueue, TopicExchange kazanovaExchange) {
        return BindingBuilder.bind(avisQueue).to(kazanovaExchange).with(avisRoutingKey);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}

package com.kazanova.gateway.security;

import io.jsonwebtoken.Claims;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Component
public class JwtAuthGlobalFilter implements GlobalFilter, Ordered {

    private final JwtGatewayService jwtGatewayService;

    public JwtAuthGlobalFilter(JwtGatewayService jwtGatewayService) {
        this.jwtGatewayService = jwtGatewayService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        // 1. Laisser passer les requêtes CORS preflight (OPTIONS) et les routes publiques
        if (method == HttpMethod.OPTIONS || isPublicRoute(path, method)) {
            return chain.filter(exchange);
        }

        // 2. Vérifier la présence du header Authorization: Bearer <token>
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return writeError(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Token JWT manquant");
        }

        String token = authHeader.substring(7);
        try {
            Claims claims = jwtGatewayService.validateAndParse(token);
            Object userIdObj = claims.get("userId");
            String role = claims.get("role", String.class);
            String email = claims.getSubject();

            // 3. Bloquer immédiatement les routes /api/admin/** si l'utilisateur n'est pas ADMIN
            if (path.startsWith("/api/admin/") && !"ADMIN".equals(role)) {
                return writeError(exchange.getResponse(), HttpStatus.FORBIDDEN, "Accès réservé aux administrateurs");
            }

            // 4. Propager l'identité aux microservices en aval via des headers dédiés
            ServerHttpRequest mutatedRequest = request.mutate()
                    .header("X-User-Id", userIdObj != null ? String.valueOf(userIdObj) : "")
                    .header("X-User-Email", email != null ? email : "")
                    .header("X-User-Role", role != null ? role : "")
                    .build();

            return chain.filter(exchange.mutate().request(mutatedRequest).build());
        } catch (Exception ex) {
            return writeError(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Token JWT invalide ou expiré");
        }
    }

    private boolean isPublicRoute(String path, HttpMethod method) {
        if (path.startsWith("/api/auth/")
                || path.startsWith("/actuator/")
                || path.startsWith("/swagger-ui")
                || path.startsWith("/v3/api-docs")
                || path.startsWith("/webjars/")
                || path.endsWith("/v3/api-docs")) {
            return true;
        }
        // Lecture publique : recherche de biens (sauf /api/biens/mes-biens), agents, fiche utilisateur publique (/api/utilisateurs/{id}) et avis
        if (method == HttpMethod.GET) {
            return (path.startsWith("/api/biens") && !path.startsWith("/api/biens/mes-biens"))
                    || path.equals("/api/utilisateurs/agents")
                    || path.matches("^/api/utilisateurs/\\d+$")
                    || path.startsWith("/api/avis/agent/");
        }
        return false;
    }

    private Mono<Void> writeError(ServerHttpResponse response, HttpStatus status, String message) {
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = "{\"status\":" + status.value() + ",\"error\":\"" + status.getReasonPhrase()
                + "\",\"message\":\"" + message + "\"}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}

package com.campusconnect.gateway.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class JwtGatewayFilter implements org.springframework.cloud.gateway.filter.GlobalFilter {
    @Value("${app.jwt.secret}")
    private String secret;

    public Mono<Void> filter(ServerWebExchange e, GatewayFilterChain c) {
        String p = e.getRequest().getPath().value();
        if (p.startsWith("/api/auth/") || p.equals("/auth/login"))
            return c.filter(e);
        String h = e.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (h == null || !h.startsWith("Bearer "))
            return reject(e);
        try {
            Jwts.parser().verifyWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8))).build()
                    .parseSignedClaims(h.substring(7));
            return c.filter(e);
        } catch (Exception x) {
            return reject(e);
        }
    }

    private Mono<Void> reject(ServerWebExchange e) {
        e.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return e.getResponse().setComplete();
    }
}

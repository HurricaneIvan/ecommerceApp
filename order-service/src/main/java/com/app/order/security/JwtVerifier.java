package com.app.order.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * Verifies JWTs issued by user-service. The signing secret MUST be identical to
 * the one user-service uses (see security.jwt.secret / SECURITY_JWT_SECRET).
 */
@Component
public class JwtVerifier {

    private final SecretKey key;

    public JwtVerifier(
            @Value("${security.jwt.secret:change-me-please-a-very-long-demo-signing-secret-key-0123456789}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    /** Returns the token subject (user id) if the token is valid and unexpired. */
    public Optional<String> verifyAndGetSubject(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Optional.ofNullable(claims.getSubject());
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}

package com.app.order.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;

/**
 * Enforces auth on /api/** : requires a valid Bearer JWT whose subject matches
 * the X-User-ID header. This closes the spoofing hole where any client could
 * set X-User-ID to act as another user. Actuator and other paths are skipped.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtVerifier jwtVerifier;

    public JwtAuthFilter(JwtVerifier jwtVerifier) {
        this.jwtVerifier = jwtVerifier;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or malformed Authorization header");
            return;
        }

        Optional<String> subject = jwtVerifier.verifyAndGetSubject(authHeader.substring(7));
        if (subject.isEmpty()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid or expired token");
            return;
        }

        String userId = request.getHeader("X-User-ID");
        if (userId == null || !userId.equals(subject.get())) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Token subject does not match X-User-ID");
            return;
        }

        filterChain.doFilter(request, response);
    }
}

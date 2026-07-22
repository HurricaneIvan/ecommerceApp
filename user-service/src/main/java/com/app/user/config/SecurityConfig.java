package com.app.user.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Provides only a BCrypt {@link PasswordEncoder}. There is no Spring Security
 * filter chain here — endpoints remain open so the gateway and other services
 * can call them freely; authentication is enforced at the frontend for this demo.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}

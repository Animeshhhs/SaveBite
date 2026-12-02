package com.savebite.app;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

// Stops a live site starting with the secrets that are published in this code
@Component
@ConditionalOnProperty(name = "demo.data", havingValue = "false")
public class LiveSettingsCheck {

    static final String DEFAULT_JWT_SECRET = "super-secret-dev-key-that-is-at-least-32-bytes-long!!";
    static final String DEFAULT_ADMIN_PASSWORD = "SaveBiteAdmin123!";

    public LiveSettingsCheck(@Value("${jwt.secret}") String jwtSecret,
                             @Value("${admin.password}") String adminPassword) {
        if (jwtSecret.isBlank() || jwtSecret.equals(DEFAULT_JWT_SECRET)) {
            throw new IllegalStateException("Set JWT_SECRET to a long random value before going live (or DEMO_DATA=true for local use).");
        }
        if (adminPassword.length() < 12 || adminPassword.equals(DEFAULT_ADMIN_PASSWORD)) {
            throw new IllegalStateException("Set ADMIN_PASSWORD to your own password of 12 or more characters before going live (or DEMO_DATA=true for local use).");
        }
    }
}

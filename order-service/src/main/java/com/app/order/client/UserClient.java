package com.app.order.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** Calls user-service purely to validate that a user exists. */
@Component
public class UserClient {

    private final RestClient restClient;

    public UserClient(RestClient.Builder builder,
                      @Value("${services.user.url:http://localhost:8082}") String userUrl) {
        this.restClient = builder.baseUrl(userUrl).build();
    }

    public boolean userExists(Long userId) {
        boolean[] found = {true};
        restClient.get()
                .uri("/api/user/{id}", userId)
                .retrieve()
                .onStatus(status -> status.value() == 404, (req, res) -> found[0] = false)
                .toBodilessEntity();
        return found[0];
    }
}

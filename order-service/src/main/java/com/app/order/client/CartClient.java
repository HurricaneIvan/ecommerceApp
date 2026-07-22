package com.app.order.client;

import com.app.order.dto.CartLineDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

/**
 * Calls cart-service — the replacement for the monolith's in-process
 * {@code cartService.getCart(...)} / {@code clearCart(...)} calls.
 */
@Component
public class CartClient {

    private static final String USER_HEADER = "X-User-ID";
    private final RestClient restClient;

    public CartClient(RestClient.Builder builder,
                      @Value("${services.cart.url:http://localhost:8083}") String cartUrl) {
        this.restClient = builder.baseUrl(cartUrl).build();
    }

    public List<CartLineDTO> getCart(String userId, String bearerToken) {
        List<CartLineDTO> lines = restClient.get()
                .uri("/api/cart")
                .header(USER_HEADER, userId)
                .header("Authorization", bearerToken)
                .retrieve()
                .body(new ParameterizedTypeReference<List<CartLineDTO>>() {});
        return lines == null ? List.of() : lines;
    }

    public void clearCart(String userId, String bearerToken) {
        restClient.delete()
                .uri("/api/cart")
                .header(USER_HEADER, userId)
                .header("Authorization", bearerToken)
                .retrieve()
                .toBodilessEntity();
    }
}

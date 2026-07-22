package com.app.cart.client;

import com.app.cart.dto.ProductDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Optional;

/** Calls product-service. product-service owns the product table; we only read from it. */
@Component
public class ProductClient {

    private final RestClient restClient;

    public ProductClient(RestClient.Builder builder,
                         @Value("${services.product.url:http://localhost:8081}") String productUrl) {
        this.restClient = builder.baseUrl(productUrl).build();
    }

    public Optional<ProductDTO> getProduct(Long productId) {
        ProductDTO product = restClient.get()
                .uri("/api/products/{id}", productId)
                .retrieve()
                .onStatus(status -> status.value() == 404, (req, res) -> { /* treat as absent */ })
                .body(ProductDTO.class);
        return Optional.ofNullable(product);
    }
}

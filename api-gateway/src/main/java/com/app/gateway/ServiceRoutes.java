package com.app.gateway;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Static routing table: maps a request path prefix to a downstream base URL.
 * This is the piece Spring Cloud Gateway would own in a heavier setup; here it
 * is a plain lookup so the whole gateway stays on the same Boot stack.
 */
@Component
public class ServiceRoutes {

    private final String productUrl;
    private final String userUrl;
    private final String cartUrl;
    private final String orderUrl;

    public ServiceRoutes(
            @Value("${services.product.url:http://localhost:8081}") String productUrl,
            @Value("${services.user.url:http://localhost:8082}") String userUrl,
            @Value("${services.cart.url:http://localhost:8083}") String cartUrl,
            @Value("${services.order.url:http://localhost:8084}") String orderUrl) {
        this.productUrl = productUrl;
        this.userUrl = userUrl;
        this.cartUrl = cartUrl;
        this.orderUrl = orderUrl;
    }

    /** Returns the target base URL for a request path, or {@code null} if unrouted. */
    public String resolve(String path) {
        if (path.startsWith("/api/products")) return productUrl;
        if (path.startsWith("/api/cart")) return cartUrl;
        if (path.startsWith("/api/order")) return orderUrl;
        // Auth + user management both live in user-service.
        if (path.startsWith("/api/auth")) return userUrl;
        // Covers /api/users, /api/user and /api/user/{id}.
        if (path.startsWith("/api/user")) return userUrl;
        return null;
    }
}

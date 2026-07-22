package com.app.cart.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Preserves the exact JSON the monolith's {@code GET /api/cart} returned: a
 * CartItem with the full product nested and {@code price} as the line total.
 */
@Data
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private CartProductDTO product;
    private Integer quantity;
    private BigDecimal price;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

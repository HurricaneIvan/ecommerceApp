package com.app.order.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.math.BigDecimal;

/**
 * A single line from cart-service's {@code GET /api/cart} response. Only the
 * fields order-service needs are declared; the rest are ignored.
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CartLineDTO {
    private Long id;
    private ProductRef product;
    private Integer quantity;
    private BigDecimal price;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ProductRef {
        private Long id;
    }
}

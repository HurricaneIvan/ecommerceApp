package com.app.cart.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * In the monolith this held {@code @ManyToOne} references to User and Product.
 * Across service boundaries those become plain foreign-key ids — this service
 * owns no user or product table. Product details are fetched from
 * product-service at read time; user existence is validated against user-service.
 */
@Entity(name = "cart_items")
@Data
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long productId;

    private Integer quantity;

    /** Line total (unit price * quantity), snapshotted at add time. */
    private BigDecimal price;

    @CreationTimestamp
    private LocalDateTime createdAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}

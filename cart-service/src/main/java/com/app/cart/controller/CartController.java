package com.app.cart.controller;

import com.app.cart.dto.CartItemRequest;
import com.app.cart.dto.CartItemResponse;
import com.app.cart.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    CartService cartService;

    @PostMapping
    public ResponseEntity<String> addToCart(@RequestHeader("X-User-ID") String userId,
                                            @RequestBody CartItemRequest request) {
        if (!cartService.addToCart(userId, request)) {
            return ResponseEntity.badRequest().body("Product out of stock or User Not found or Product not found");
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeFromCart(
            @RequestHeader("X-User-ID") String userId,
            @PathVariable Long productId) {
        boolean deleted = cartService.deleteItemFromCart(userId, productId);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<CartItemResponse>> fetchCart(@RequestHeader("X-User-ID") String userId) {
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    /**
     * Clears the whole cart for a user. Not used by the frontend — order-service
     * calls this after an order is placed, replacing the monolith's in-process
     * {@code cartService.clearCart(...)} call.
     */
    @DeleteMapping
    public ResponseEntity<Void> clearCart(@RequestHeader("X-User-ID") String userId) {
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }
}

package com.app.order.controller;

import com.app.order.dto.OrderResponse;
import com.app.order.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// Note: the monolith used @RestController("/api/order"), which set a bean name
// rather than a path (a bug the frontend's orders.ts flagged). Corrected here to
// a proper @RequestMapping so POST /api/order resolves.
@RestController
@RequestMapping("/api/order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestHeader("X-User-ID") String userId,
            @RequestHeader("Authorization") String authorization) {
        // Forward the caller's token to cart-service, which also enforces it.
        return orderService.createOrder(userId, authorization)
                .map(orderResponse -> new ResponseEntity<>(orderResponse, HttpStatus.CREATED))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }
}

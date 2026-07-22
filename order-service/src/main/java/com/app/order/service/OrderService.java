package com.app.order.service;

import com.app.order.client.CartClient;
import com.app.order.client.UserClient;
import com.app.order.dto.CartLineDTO;
import com.app.order.dto.OrderItemDTO;
import com.app.order.dto.OrderResponse;
import com.app.order.model.Order;
import com.app.order.model.OrderItem;
import com.app.order.model.OrderStatus;
import com.app.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartClient cartClient;
    private final UserClient userClient;
    private final OrderRepository orderRepository;

    public Optional<OrderResponse> createOrder(String userId, String bearerToken) {
        List<CartLineDTO> cartItems = cartClient.getCart(userId, bearerToken);
        if (cartItems.isEmpty()) {
            return Optional.empty();
        }
        if (!userClient.userExists(Long.valueOf(userId))) {
            return Optional.empty();
        }

        BigDecimal totalPrice = cartItems.stream()
                .map(CartLineDTO::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order();
        order.setUserId(Long.valueOf(userId));
        order.setStatus(OrderStatus.CONFIRMED);
        order.setTotalAmount(totalPrice);
        List<OrderItem> orderItems = cartItems.stream()
                .map(item -> new OrderItem(
                        null,
                        item.getProduct().getId(),
                        item.getQuantity(),
                        item.getPrice(),
                        order
                ))
                .toList();
        order.setItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        cartClient.clearCart(userId, bearerToken);

        return Optional.of(mapToOrderResponse(savedOrder));
    }

    private OrderResponse mapToOrderResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getItems().stream()
                        .map(orderItem -> new OrderItemDTO(
                                orderItem.getId(),
                                orderItem.getProductId(),
                                orderItem.getQuantity(),
                                orderItem.getPrice(),
                                orderItem.getPrice().multiply(new BigDecimal(orderItem.getQuantity()))
                        ))
                        .toList(),
                order.getCreatedAt()
        );
    }
}

package com.app.cart.service;

import com.app.cart.client.ProductClient;
import com.app.cart.client.UserClient;
import com.app.cart.dto.CartItemRequest;
import com.app.cart.dto.CartItemResponse;
import com.app.cart.dto.CartProductDTO;
import com.app.cart.dto.ProductDTO;
import com.app.cart.model.CartItem;
import com.app.cart.repository.CartItemRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductClient productClient;
    private final UserClient userClient;

    public boolean addToCart(String userId, CartItemRequest request) {
        Optional<ProductDTO> productOpt = productClient.getProduct(request.getProductId());
        if (productOpt.isEmpty()) {
            return false;
        }
        ProductDTO product = productOpt.get();
        if (product.getStockQuantity() < request.getQuantity()) {
            return false;
        }
        if (!userClient.userExists(Long.valueOf(userId))) {
            return false;
        }

        Long uid = Long.valueOf(userId);
        CartItem existingCartItem = cartItemRepository.findByUserIdAndProductId(uid, request.getProductId());
        if (existingCartItem != null) {
            existingCartItem.setQuantity(existingCartItem.getQuantity() + request.getQuantity());
            existingCartItem.setPrice(product.getPrice().multiply(BigDecimal.valueOf(existingCartItem.getQuantity())));
            cartItemRepository.save(existingCartItem);
        } else {
            CartItem cartItem = new CartItem();
            cartItem.setUserId(uid);
            cartItem.setProductId(request.getProductId());
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(product.getPrice().multiply(BigDecimal.valueOf(request.getQuantity())));
            cartItemRepository.save(cartItem);
        }
        return true;
    }

    public boolean deleteItemFromCart(String userId, Long productId) {
        boolean productExists = productClient.getProduct(productId).isPresent();
        boolean userExists = userClient.userExists(Long.valueOf(userId));

        if (productExists && userExists) {
            cartItemRepository.deleteByUserIdAndProductId(Long.valueOf(userId), productId);
            return true;
        }
        return false;
    }

    public List<CartItemResponse> getCart(String userId) {
        return cartItemRepository.findByUserId(Long.valueOf(userId)).stream()
                .map(this::mapToResponse)
                .toList();
    }

    public void clearCart(String userId) {
        cartItemRepository.deleteByUserId(Long.valueOf(userId));
    }

    /** Enriches a stored cart line with live product details from product-service. */
    private CartItemResponse mapToResponse(CartItem item) {
        CartProductDTO productView = productClient.getProduct(item.getProductId())
                .map(p -> new CartProductDTO(
                        Long.valueOf(p.getId()),
                        p.getName(),
                        p.getDescription(),
                        p.getPrice(),
                        p.getStockQuantity(),
                        p.getCategory(),
                        p.getImageUrl(),
                        p.getActive()))
                .orElseGet(() -> new CartProductDTO(
                        item.getProductId(), null, null, null, null, null, null, null));

        return new CartItemResponse(
                item.getId(),
                productView,
                item.getQuantity(),
                item.getPrice(),
                item.getCreatedAt(),
                item.getUpdatedAt());
    }
}

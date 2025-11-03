package com.orgo_basket.order.service.imp1;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.User.User;
import com.orgo_basket.User.UserRepository;
import com.orgo_basket.order.dto.AddToCartDto;
import com.orgo_basket.order.entity.AddToCart;
import com.orgo_basket.order.repository.AddToCartRepository;
import com.orgo_basket.order.service.AddToCartService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AddToCartServiceImpl implements AddToCartService {

    private final AddToCartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final VariantRepository variantRepository;

    @Override
    public AddToCartDto addToCart(AddToCartDto dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Variant variant = variantRepository.findById(dto.getVariantId())
                .orElseThrow(() -> new RuntimeException("Variant not found"));

        if (dto.getQuantity() > variant.getStockQty()) {
            throw new RuntimeException("Cannot add more than available stock");
        }

        // Check if cart already has this variant
        AddToCart cartItem = cartRepository.findByUserIdAndVariantId(user.getId(), variant.getId())
                .orElse(AddToCart.builder()
                        .user(user)
                        .product(variant.getProduct())
                        .variant(variant)
                        .quantity(0)
                        .unitPrice(variant.getPrice())
                        .build());

        // Increase quantity
        int newQuantity = cartItem.getQuantity() + dto.getQuantity();
        if (newQuantity > variant.getStockQty()) {
            throw new RuntimeException("Cannot exceed stock quantity");
        }
        cartItem.setQuantity(newQuantity);
        cartItem.setTotalPrice(variant.getPrice().multiply(BigDecimal.valueOf(newQuantity)));

        cartItem = cartRepository.save(cartItem);

        return toDto(cartItem);
    }

    @Override
    public AddToCartDto updateCartItem(Long id, Integer quantity) {
        AddToCart cartItem = cartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (quantity > cartItem.getVariant().getStockQty()) {
            throw new RuntimeException("Cannot exceed stock quantity");
        }
        cartItem.setQuantity(quantity);
        cartItem.setTotalPrice(cartItem.getUnitPrice().multiply(BigDecimal.valueOf(quantity)));
        return toDto(cartRepository.save(cartItem));
    }

    @Override
    public void removeCartItem(Long id) {
        cartRepository.deleteById(id);
    }

    @Override
    public List<AddToCartDto> getCartItems(Long userId) {
        return cartRepository.findByUser(userRepository.findById(userId)
                        .orElseThrow(() -> new RuntimeException("User not found")))
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public void clearCart(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        cartRepository.findByUser(user).forEach(cartRepository::delete);
    }

    private AddToCartDto toDto(AddToCart cart) {
        return AddToCartDto.builder()
                .id(cart.getId())
                .userId(cart.getUser().getId())
                .productId(cart.getProduct().getId())
                .variantId(cart.getVariant().getId())
                .productName(cart.getProduct().getName())
                .variantName(cart.getVariant().getVariantName())
                .quantity(cart.getQuantity())
                .unitPrice(cart.getUnitPrice())
                .totalPrice(cart.getTotalPrice())
                .build();
    }
}


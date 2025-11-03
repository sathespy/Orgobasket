package com.orgo_basket.order.service;

import com.orgo_basket.order.dto.AddToCartDto;

import java.util.List;

public interface AddToCartService {

    AddToCartDto addToCart(AddToCartDto dto);

    AddToCartDto updateCartItem(Long id, Integer quantity);

    void removeCartItem(Long id);

    List<AddToCartDto> getCartItems(Long userId);

    void clearCart(Long userId);
}
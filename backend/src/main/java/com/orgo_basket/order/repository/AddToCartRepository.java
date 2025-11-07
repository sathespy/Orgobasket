package com.orgo_basket.order.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.orgo_basket.User.User;
import com.orgo_basket.order.entity.AddToCart;

public interface AddToCartRepository extends JpaRepository<AddToCart, Long> {

	List<AddToCart> findByUserOrderByIdAsc(User user);

    Optional<AddToCart> findByUserIdAndVariantId(Long userId, Long variantId);
}
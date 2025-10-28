package com.orgo_basket.order.repository;

import com.orgo_basket.order.entity.OrderEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    OrderEntity findByProductId(String productId);
    List<OrderEntity> findByUserId(Long userId);
}

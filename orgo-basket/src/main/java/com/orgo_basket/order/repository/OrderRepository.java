package com.orgo_basket.order.repository;

import com.orgo_basket.order.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    OrderEntity findByProductId(String productId);
}

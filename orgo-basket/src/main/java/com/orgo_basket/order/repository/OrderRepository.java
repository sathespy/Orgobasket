package com.orgo_basket.order.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.orgo_basket.order.entity.OrderEntity;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
	 List<OrderEntity> findByUserId(Long userId);
}


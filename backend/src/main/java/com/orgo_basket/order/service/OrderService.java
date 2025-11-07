package com.orgo_basket.order.service;

import java.util.List;
import java.util.Map;

import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;

public interface OrderService {
	Map<String, Object> createOrder(OrderRequestDTO dto);

	List<OrderEntity> getAllOrders();

	OrderEntity getOrderById(Long id);

	OrderEntity updatePaymentStatus(Long id, String status);

	List<OrderEntity> getOrdersByUserId(Long userId);

}
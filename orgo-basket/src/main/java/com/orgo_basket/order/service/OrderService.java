package com.orgo_basket.order.service;

//import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;
import java.util.List;

public interface OrderService {
//    OrderEntity createOrder(OrderRequestDTO dto);
    List<OrderEntity> getAllOrders();
    OrderEntity getOrderById(Long id);
    OrderEntity updatePaymentStatus(Long id, String status);
}
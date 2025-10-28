package com.orgo_basket.order.service;

import com.orgo_basket.order.dto.OrderDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.entity.OrderEntity.OrderStatus;
import com.orgo_basket.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;

    // Create / Save
    public OrderDTO saveOrder(OrderDTO orderDTO) {
        OrderEntity entity = new OrderEntity();
        entity.setProductId(orderDTO.getProductId());
        entity.setOrderId(orderDTO.getOrderId());
        entity.setProductName(orderDTO.getProductName());
        entity.setQuantity(orderDTO.getQuantity());
        entity.setPricePerItem(orderDTO.getPricePerItem());
        entity.setTotalAmount(orderDTO.getQuantity() * orderDTO.getPricePerItem());
        entity.setStatus(orderDTO.getStatus() != null ? orderDTO.getStatus() : OrderStatus.PENDING);

        entity.setOrderDate(orderDTO.getOrderDate() != null ? orderDTO.getOrderDate() : new Date());
        entity.setDeliveryDate(orderDTO.getDeliveryDate());

        OrderEntity savedEntity = orderRepository.save(entity);
        return mapToDTO(savedEntity);
    }

    // Read all
    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    // Read by ID
    public OrderDTO getOrderById(Long id) {
        return orderRepository.findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + id));
    }
 // 🟢 Get all orders for a specific user
    public List<OrderDTO> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }


    // Update
    public OrderDTO updateOrder(Long id, OrderDTO orderDTO) {
        OrderEntity existing = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + id));

        existing.setProductId(orderDTO.getProductId());
        existing.setOrderId(orderDTO.getOrderId());
        existing.setProductName(orderDTO.getProductName());
        existing.setQuantity(orderDTO.getQuantity());
        existing.setPricePerItem(orderDTO.getPricePerItem());
        existing.setTotalAmount(orderDTO.getQuantity() * orderDTO.getPricePerItem());
        existing.setStatus(orderDTO.getStatus() != null ? orderDTO.getStatus() : existing.getStatus());
        existing.setOrderDate(orderDTO.getOrderDate() != null ? orderDTO.getOrderDate() : existing.getOrderDate());
        existing.setDeliveryDate(orderDTO.getDeliveryDate());

        return mapToDTO(orderRepository.save(existing));
    }

    // Delete
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found with id " + id);
        }
        orderRepository.deleteById(id);
    }

    // Helper: map Entity → DTO
    private OrderDTO mapToDTO(OrderEntity entity) {
        OrderDTO dto = new OrderDTO();
        dto.setId(entity.getId());
        dto.setProductId(entity.getProductId());
        dto.setOrderId(entity.getOrderId());
        dto.setProductName(entity.getProductName());
        dto.setQuantity(entity.getQuantity());
        dto.setPricePerItem(entity.getPricePerItem());
        dto.setTotalAmount(entity.getTotalAmount());
        dto.setStatus(entity.getStatus());
        dto.setOrderDate(entity.getOrderDate());
        dto.setDeliveryDate(entity.getDeliveryDate());
        return dto;
    } 
}

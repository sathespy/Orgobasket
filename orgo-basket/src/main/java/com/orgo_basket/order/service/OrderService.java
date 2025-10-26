package com.orgo_basket.order.service;

import com.orgo_basket.order.dto.OrderDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor  // Lombok generates constructor for final fields
public class OrderService {

    private final OrderRepository orderRepository;  // final + @RequiredArgsConstructor replaces @Autowired

    // Create / Save
    public OrderDTO saveOrder(OrderDTO orderDTO) {
        double totalAmount = 0.0;
        if (orderDTO.getQuantity() != null && orderDTO.getPricePerItem() != null) {
            totalAmount = orderDTO.getQuantity() * orderDTO.getPricePerItem();
        }

        OrderEntity entity = new OrderEntity();
        entity.setProductId(orderDTO.getProductId());
        entity.setProductName(orderDTO.getProductName());
        entity.setQuantity(orderDTO.getQuantity());
        entity.setQuantityUnit(orderDTO.getQuantityUnit());
        entity.setPricePerItem(orderDTO.getPricePerItem());
        entity.setTotalAmount(totalAmount);
        entity.setDiscount(orderDTO.getDiscount());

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

    // Update
    public OrderDTO updateOrder(Long id, OrderDTO orderDTO) {
        OrderEntity existing = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + id));

        existing.setProductId(orderDTO.getProductId());
        existing.setProductName(orderDTO.getProductName());
        existing.setQuantity(orderDTO.getQuantity());
        existing.setQuantityUnit(orderDTO.getQuantityUnit());
        existing.setPricePerItem(orderDTO.getPricePerItem());
        existing.setTotalAmount(orderDTO.getQuantity() * orderDTO.getPricePerItem());
        existing.setDiscount(orderDTO.getDiscount());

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
        return new OrderDTO(
                entity.getId(),
                entity.getProductId(),
                entity.getProductName(),
                entity.getQuantity(),
                entity.getQuantityUnit(),
                entity.getPricePerItem(),
                entity.getTotalAmount(),
                entity.getDiscount()
        );
    }
}

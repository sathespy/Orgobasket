package com.orgo_basket.order.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Date;

import com.orgo_basket.order.entity.OrderEntity.OrderStatus;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {
    private Long id;
    private String productId;
    private String orderId;
    private String productName;
    private Double quantity;
    private Double pricePerItem;
    private Double totalAmount;
    private OrderStatus status;
    private Date orderDate;
    private Date deliveryDate;
    
}

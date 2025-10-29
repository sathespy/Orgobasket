package com.orgo_basket.order.entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.*;

import com.orgo_basket.Auth.User;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false, unique = true)
    private String productId;

    @Column(name = "order_id", nullable = false, unique = true)
    private String orderId;
    
    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(name = "quantity")
    private Double quantity;

    @Column(name = "orderDate")
    private Date orderDate;
    
    @Enumerated(EnumType.STRING)  
    @Column(name = "status")
    private OrderStatus status;
    
    @Column(name = "price_per_item")
    private Double pricePerItem;
    
    @Column(name = "deliveryDate")
    private Date deliveryDate;
    
  
    @Column(name = "total_amount")
    private Double totalAmount;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "invoice_number")
    private String invoiceNumber;
    
    public enum OrderStatus {
        PENDING,
        CONFIRMED,
        SHIPPED,
        DELIVERED,
        CANCELLED
    }
    
}

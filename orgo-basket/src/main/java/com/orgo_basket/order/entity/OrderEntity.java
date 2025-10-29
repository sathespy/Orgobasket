package com.orgo_basket.order.entity;

import java.time.LocalDate;
import java.util.List;

import com.orgo_basket.Auth.User;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String orderId;  
    
    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String customerEmail;

    @Column(nullable = false)
    private String customerPhone;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus orderStatus = OrderStatus.PENDING;

    private String address;
    private String city;
    private String zipCode;

    // ===== Location Info =====
    private String locationLabel;
    private Double latitude;
    private Double longitude;

    // ===== Order Summary =====
    private Double totalAmount;
    private LocalDate orderDate;
    

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    // ===== Payment Info =====
    private String paymentId;        
    private String orderIdRazorpay;  
    private String paymentStatus;    
    private String paymentMethod;    
    private Double amountPaid;       

    // ===== Embedded Items List =====
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "order_items",
        joinColumns = @JoinColumn(name = "order_id")
    )
    private List<OrderItem> items;

    // ===== Embedded Class for Items =====
    @Embeddable
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItem {
        private Long productId;
        private String name;
        private String category;
        private Double price;
        private Double originalPrice;
        private Integer stockQuantity;
    }
}

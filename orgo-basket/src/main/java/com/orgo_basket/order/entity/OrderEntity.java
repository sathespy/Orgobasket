package com.orgo_basket.order.entity;

import jakarta.persistence.*;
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

    @Column(name = "product_id", nullable = false, unique = true)
    private String productId;

    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(name = "quantity")
    private Double quantity;

    @Column(name = "quantity_unit")
    private String quantityUnit;

    @Column(name = "price_per_item")
    private Double pricePerItem;

    @Column(name = "total_amount")
    private Double totalAmount;

    @Column(name = "discount")
    private String discount;
}

package com.orgo_basket.order.entity;

import java.math.BigDecimal;

import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.User.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;


@Entity
@Table(name = "cart_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddToCart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The user who owns this cart item
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    // Product reference
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Product product;

    // Variant reference (single variant per cart item)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "variant_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Variant variant;

    // Quantity added to cart (cannot exceed variant stock)
    @Column(nullable = false)
    private Integer quantity;

    // Price per unit (copied from variant.price)
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    // Total price for this cart item (quantity * unitPrice)
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;
}
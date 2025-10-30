package com.orgo_basket.order.entity;

public enum OrderStatus {
    PENDING,     // Order placed but not yet confirmed
    CONFIRMED,   // Seller/Admin approved the order
    SHIPPED,     // Out for delivery / in transit
    DELIVERED,   // Successfully delivered
    CANCELLED    // Cancelled by user or admin
}

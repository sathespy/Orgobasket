package com.orgo_basket.order.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {
    private Long id;
    private String productId;
    private String productName;
    private Double quantity;
    private String quantityUnit;
    private Double pricePerItem;
    private Double totalAmount;
    private String discount;
}

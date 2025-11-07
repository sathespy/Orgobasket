package com.orgo_basket.order.dto;

import java.math.BigDecimal;

import com.orgo_basket.Product.dto.VariantDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddToCartDto {
    private Long id;
    private Long userId;
    private Long productId;
    private Long variantId;
    private String productName;
    private VariantDto variant;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
}
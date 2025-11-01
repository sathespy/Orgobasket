package com.orgo_basket.Product.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VariantDto {
    private Long id;
    private String variantName;
    private BigDecimal price;
    private BigDecimal mrp;
    private Integer stockQty;
    private Double rating;
    private List<String> images;
    private Long productId;
}

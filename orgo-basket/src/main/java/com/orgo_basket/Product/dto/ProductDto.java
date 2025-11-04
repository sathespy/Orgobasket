package com.orgo_basket.Product.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private String section;
    private Boolean isActive;
    private Long categoryId;
    private String categoryName; // convenience
    // include only essential variant info for list
    private VariantDto defaultVariant;
    private List<VariantDto> variants;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

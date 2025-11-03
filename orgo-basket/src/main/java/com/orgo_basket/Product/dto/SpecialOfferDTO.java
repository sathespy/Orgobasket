package com.orgo_basket.Product.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class SpecialOfferDTO {
    private Long id;
    private String productName;
    private String variantName;
    private Double actualPrice;
    private Double offerPrice;
    private Double minCartValue;
    private Boolean active;
    private String imageUrl;
}

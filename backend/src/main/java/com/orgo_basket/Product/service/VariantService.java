package com.orgo_basket.Product.service;

import com.orgo_basket.Product.dto.VariantDto;
import java.util.List;

public interface VariantService {
    VariantDto createVariant(Long productId, VariantDto dto);
    List<VariantDto> getVariantsByProduct(Long productId);
    VariantDto getVariant(Long id);
    VariantDto updateVariant(Long id, VariantDto dto);
    void deleteVariant(Long id);
    
    boolean isInStock(Long variantId, int requiredQty);
    void reduceStock(Long variantId, int purchasedQty);

}

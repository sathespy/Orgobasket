package com.orgo_basket.Product.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.dto.VariantDto;

public interface VariantService {
//    VariantDto createVariant(Long productId, VariantDto dto);
	 VariantDto createVariant(Long productId, VariantDto dto, List<MultipartFile> files);
    List<VariantDto> getVariantsByProduct(Long productId);
    VariantDto getVariant(Long id);
//    VariantDto updateVariant(Long id, VariantDto dto);
    VariantDto updateVariant(Long id, VariantDto dto, List<MultipartFile> files);
    void deleteVariant(Long id);
    
    boolean isInStock(Long variantId, int requiredQty);
    void reduceStock(Long variantId, int purchasedQty);

}

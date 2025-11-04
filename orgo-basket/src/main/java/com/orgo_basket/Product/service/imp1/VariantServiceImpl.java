package com.orgo_basket.Product.service.imp1;

import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.Product.service.VariantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VariantServiceImpl implements VariantService {

    private final VariantRepository variantRepository;
    private final ProductRepository productRepository;
    
    @Override
    public boolean isInStock(Long variantId, int requiredQty) {
        Variant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));
        return variant.getStockQty() >= requiredQty;
    }

    @Override
    public void reduceStock(Long variantId, int purchasedQty) {
        Variant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));

        if (variant.getStockQty() < purchasedQty) {
            throw new RuntimeException("Not enough stock available");
        }

        variant.setStockQty(variant.getStockQty() - purchasedQty);
        variantRepository.save(variant);
    }


    @Override
    public VariantDto createVariant(Long productId, VariantDto dto) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Variant v = Variant.builder()
                .variantName(dto.getVariantName())
                .price(dto.getPrice())
                .mrp(dto.getMrp())
                .stockQty(dto.getStockQty())
                .rating(dto.getRating())
                .images(dto.getImages())
                .product(product)
                .build();

        v = variantRepository.save(v);
        dto.setId(v.getId());
        dto.setProductId(productId);
        return dto;
    }

    @Override
    public List<VariantDto> getVariantsByProduct(Long productId) {
        return variantRepository.findByProductId(productId).stream()
                .map(v -> VariantDto.builder()
                        .id(v.getId())
                        .variantName(v.getVariantName())
                        .price(v.getPrice())
                        .mrp(v.getMrp())
                        .stockQty(v.getStockQty())
                        .rating(v.getRating())
                        .images(v.getImages())
                        .productId(productId)
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public VariantDto getVariant(Long id) {
        Variant v = variantRepository.findById(id).orElseThrow(() -> new RuntimeException("Variant not found"));
        return VariantDto.builder()
                .id(v.getId())
                .variantName(v.getVariantName())
                .price(v.getPrice())
                .mrp(v.getMrp())
                .stockQty(v.getStockQty())
                .rating(v.getRating())
                .images(v.getImages())
                .productId(v.getProduct() != null ? v.getProduct().getId() : null)
                .build();
    }

    @Override
    public VariantDto updateVariant(Long id, VariantDto dto) {
        Variant v = variantRepository.findById(id).orElseThrow(() -> new RuntimeException("Variant not found"));
        v.setVariantName(dto.getVariantName());
        v.setPrice(dto.getPrice());
        v.setMrp(dto.getMrp());
        v.setStockQty(dto.getStockQty());
        v.setRating(dto.getRating());
        v.setImages(dto.getImages());
        v = variantRepository.save(v);
        dto.setId(v.getId());
        dto.setProductId(v.getProduct() != null ? v.getProduct().getId() : null);
        return dto;
    }

    @Override
    public void deleteVariant(Long id) {
        variantRepository.deleteById(id);
    }
}

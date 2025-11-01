package com.orgo_basket.Product.service.imp1;

import com.orgo_basket.Product.dto.ProductDto;
import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.CategoryRepository;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.Product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final VariantRepository variantRepository;

    @Override
    public ProductDto createProduct(ProductDto dto) {
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Product product = Product.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .section(dto.getSection())
                .isActive(dto.getIsActive() == null ? true : dto.getIsActive())
                .category(category)
                .build();

        product = productRepository.save(product);

        return toDto(product, false);
    }

    @Override
    public ProductDto getProduct(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        return toDto(p, true); // include variants
    }

    @Override
    public Page<ProductDto> getProductsByCategory(Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "name"));
        Page<Product> products = productRepository.findByCategoryId(categoryId, pageable);

        List<ProductDto> dtos = products.getContent().stream()
                .map(p -> {
                    ProductDto dto = toDto(p, false);
                    // choose defaultVariant as first available variant if exists
                    if (p.getVariants() != null && !p.getVariants().isEmpty()) {
                        Variant v = p.getVariants().get(0);
                        dto.setDefaultVariant(VariantDto.builder()
                                .id(v.getId())
                                .variantName(v.getVariantName())
                                .price(v.getPrice())
                                .mrp(v.getMrp())
                                .rating(v.getRating())
                                .stockQty(v.getStockQty())
                                .images(v.getImages())
                                .productId(p.getId())
                                .build());
                    }
                    return dto;
                })
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, products.getTotalElements());
    }

    @Override
    public ProductDto updateProduct(Long id, ProductDto dto) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        p.setName(dto.getName());
        p.setDescription(dto.getDescription());
        p.setSection(dto.getSection());
        p.setIsActive(dto.getIsActive());
        // optionally update category:
        if (dto.getCategoryId() != null && !dto.getCategoryId().equals(p.getCategory().getId())) {
            Category newCat = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            p.setCategory(newCat);
        }
        p = productRepository.save(p);
        return toDto(p, false);
    }

    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    private ProductDto toDto(Product p, boolean includeVariants) {
        ProductDto.ProductDtoBuilder b = ProductDto.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .section(p.getSection())
                .isActive(p.getIsActive());

        if (p.getCategory() != null) {
            b.categoryId(p.getCategory().getId())
             .categoryName(p.getCategory().getName());
        }

        if (includeVariants && p.getVariants() != null) {
            List<VariantDto> variants = p.getVariants().stream().map(v -> VariantDto.builder()
                    .id(v.getId())
                    .variantName(v.getVariantName())
                    .price(v.getPrice())
                    .mrp(v.getMrp())
                    .stockQty(v.getStockQty())
                    .rating(v.getRating())
                    .images(v.getImages())
                    .productId(p.getId())
                    .build())
                .collect(Collectors.toList());
            b.variants(variants);
        }

        return b.build();
    }
}

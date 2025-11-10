package com.orgo_basket.Product.service.imp1;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.orgo_basket.Product.dto.ProductDto;
import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.repository.CategoryRepository;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.Product.service.ProductService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;
	private final VariantRepository variantRepository;

	
	@Override
	public List<ProductDto> getAllProducts() {
	    List<Product> products = productRepository.findAll(Sort.by(Sort.Direction.ASC, "name"));

	    return products.stream()
	            .map(product -> toDto(product, true)) // includeVariants = true if you want variants too
	            .collect(Collectors.toList());
	}

	@Override
	public ProductDto createProduct(ProductDto dto) {
		Category category = categoryRepository.findById(dto.getCategoryId())
				.orElseThrow(() -> new RuntimeException("Category not found"));

		Product product = Product.builder().name(dto.getName()).description(dto.getDescription())
				.section(dto.getSection()).isActive(dto.getIsActive() == null ? true : dto.getIsActive())
				.category(category).build();

		product = productRepository.save(product);

		return toDto(product, false);
	}

	@Override
	public ProductDto getProduct(Long id) {
		Product p = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));

		return toDto(p, true); // include variants
	}

	@Override
	public Page<ProductDto> getProductsByCategory(Long categoryId, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "name"));
		Page<Product> products = productRepository.findByCategoryId(categoryId, pageable);

		// Map products to DTOs and include all variants
		List<ProductDto> dtos = products.getContent().stream().map(p -> toDto(p, true)) // includeVariants = true
				.collect(Collectors.toList());

		return new PageImpl<>(dtos, pageable, products.getTotalElements());
	}

	@Override
	public ProductDto updateProduct(Long id, ProductDto dto) {
		Product p = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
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
	public Page<ProductDto> getAllProducts(int page, int size) {
	    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
	    Page<Product> products = productRepository.findAll(pageable);

	    List<ProductDto> dtos = products.getContent()
	            .stream()
	            .map(p -> toDto(p, true))
	            .collect(Collectors.toList());

	    return new PageImpl<>(dtos, pageable, products.getTotalElements());
	}


	@Override
	public void deleteProduct(Long id) {
		productRepository.deleteById(id);
	}

	private ProductDto toDto(Product p, boolean includeVariants) {
		ProductDto.ProductDtoBuilder b = ProductDto.builder().id(p.getId()).name(p.getName())
				.description(p.getDescription()).section(p.getSection()).isActive(p.getIsActive());

		if (p.getCategory() != null) {
			b.categoryId(p.getCategory().getId()).categoryName(p.getCategory().getName());
		}

		b.createdAt(p.getCreatedAt()).updatedAt(p.getUpdatedAt());

		if (includeVariants && p.getVariants() != null) {
			List<VariantDto> variants = p.getVariants().stream()
					.map(v -> VariantDto.builder().id(v.getId()).variantName(v.getVariantName()).price(v.getPrice())
							.mrp(v.getMrp()).stockQty(v.getStockQty()).rating(v.getRating()).images(v.getImages())
							.productId(p.getId()).build())
					.collect(Collectors.toList());
			b.variants(variants); // now includes all variants
			// optional: set defaultVariant as first variant if not present
			if (!variants.isEmpty()) {
				b.defaultVariant(variants.get(0));
			}
		}

		return b.build();
	}
	
	@Override
	public List<ProductDto> searchProducts(String query) {
	    List<Product> products = productRepository
	            .findByNameContainingIgnoreCaseOrCategory_NameContainingIgnoreCase(query, query);
	    return products.stream()
	            .map(this::convertToDto)
	            .collect(Collectors.toList());
	}
	private ProductDto convertToDto(Product product) {
	    ProductDto.ProductDtoBuilder builder = ProductDto.builder()
	            .id(product.getId())
	            .name(product.getName())
	            .description(product.getDescription())
	            .section(product.getSection())
	            .isActive(product.getIsActive())
	            .createdAt(product.getCreatedAt())
	            .updatedAt(product.getUpdatedAt());

	    // Category माहिती
	    if (product.getCategory() != null) {
	        builder.categoryId(product.getCategory().getId());
	        builder.categoryName(product.getCategory().getName());
	    }

	    // Variants convert करा
	    if (product.getVariants() != null && !product.getVariants().isEmpty()) {
	        List<VariantDto> variantDtos = product.getVariants().stream().map(variant -> VariantDto.builder()
	                .id(variant.getId())
	                .variantName(variant.getVariantName())
	                .price(variant.getPrice())
	                .mrp(variant.getMrp())
	                .stockQty(variant.getStockQty())
	                .rating(variant.getRating())
	                .build()
	        ).toList();

	        builder.variants(variantDtos);

	        // default variant — पहिला variant ठेवू
	        builder.defaultVariant(variantDtos.get(0));
	    }

	    return builder.build();
	}

	
}

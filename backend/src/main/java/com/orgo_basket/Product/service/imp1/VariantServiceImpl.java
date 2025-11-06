package com.orgo_basket.Product.service.imp1;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.Product.service.VariantService;
import com.orgo_basket.service.FileStorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VariantServiceImpl implements VariantService {

	private final VariantRepository variantRepository;
	private final ProductRepository productRepository;
    private final FileStorageService fileStorageService;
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


//	@Override
//	public VariantDto createVariant(Long productId, VariantDto dto) {
//		Product product = productRepository.findById(productId)
//				.orElseThrow(() -> new RuntimeException("Product not found"));
//
//		Variant v = Variant.builder().variantName(dto.getVariantName()).price(dto.getPrice()).mrp(dto.getMrp())
//				.stockQty(dto.getStockQty()).rating(dto.getRating()).images(dto.getImages()).product(product).build();
//
//		v = variantRepository.save(v);
//		dto.setId(v.getId());
//		dto.setProductId(productId);
//		return dto;
//	}
    
    @Override
    public VariantDto createVariant(Long productId, VariantDto dto, List<MultipartFile> files) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        List<String> fileNames = null;
        if (files != null && !files.isEmpty()) {
            try {
                fileNames = files.stream()
                        .filter(file -> !file.isEmpty())
                        .map(file -> {
                            String savedFile = fileStorageService.saveFile(file);
                            return "/uploads/" + savedFile; // consistent path for frontend
                        })
                        .collect(Collectors.toList());
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload variant images: " + e.getMessage());
            }
        }
        Variant v = Variant.builder()
                .variantName(dto.getVariantName())
                .price(dto.getPrice())
                .mrp(dto.getMrp())
                .stockQty(dto.getStockQty())
                .rating(dto.getRating())
                .images(fileNames)
                .product(product)
                .build();
        v = variantRepository.save(v);
        dto.setId(v.getId());
        dto.setProductId(productId);
        dto.setImages(v.getImages());
        return dto;
    }













	@Override
	public List<VariantDto> getVariantsByProduct(Long productId) {
		return variantRepository.findByProductId(productId).stream()
				.map(v -> VariantDto.builder().id(v.getId()).variantName(v.getVariantName()).price(v.getPrice())
						.mrp(v.getMrp()).stockQty(v.getStockQty()).rating(v.getRating()).images(v.getImages())
						.productId(productId).build())
				.collect(Collectors.toList());
	}

	@Override
	public VariantDto getVariant(Long id) {
		Variant v = variantRepository.findById(id).orElseThrow(() -> new RuntimeException("Variant not found"));
		return VariantDto.builder().id(v.getId()).variantName(v.getVariantName()).price(v.getPrice()).mrp(v.getMrp())
				.stockQty(v.getStockQty()).rating(v.getRating()).images(v.getImages())
				.productId(v.getProduct() != null ? v.getProduct().getId() : null).build();
	}

//	@Override
//	public VariantDto updateVariant(Long id, VariantDto dto) {
//		Variant v = variantRepository.findById(id).orElseThrow(() -> new RuntimeException("Variant not found"));
//		v.setVariantName(dto.getVariantName());
//		v.setPrice(dto.getPrice());
//		v.setMrp(dto.getMrp());
//		v.setStockQty(dto.getStockQty());
//		v.setRating(dto.getRating());
//		v.setImages(dto.getImages());
//		v = variantRepository.save(v);
//		dto.setId(v.getId());
//		dto.setProductId(v.getProduct() != null ? v.getProduct().getId() : null);
//		return dto;
//	}

	
	@Override
	public VariantDto updateVariant(Long id, VariantDto dto, List<MultipartFile> files) {
	    Variant v = variantRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Variant not found"));
	    v.setVariantName(dto.getVariantName());
	    v.setPrice(dto.getPrice());
	    v.setMrp(dto.getMrp());
	    v.setStockQty(dto.getStockQty());
	    v.setRating(dto.getRating());
	    if (files != null && !files.isEmpty()) {
	        // Delete old files if needed
	        if (v.getImages() != null) {
	            v.getImages().forEach(fileStorageService::deleteFile);
	        }
	        try {
	            // Save new files and prepend /uploads/ to each filename
	            List<String> newFiles = files.stream()
	                    .filter(file -> !file.isEmpty())
	                    .map(file -> {
	                        String savedFile = fileStorageService.saveFile(file);
	                        return "/uploads/" + savedFile; // consistent path for frontend
	                    })
	                    .collect(Collectors.toList());
	            v.setImages(newFiles);
	        } catch (Exception e) {
	            throw new RuntimeException("Failed to upload variant images: " + e.getMessage());
	        }
	    }
	    v = variantRepository.save(v);
	    dto.setId(v.getId());
	    dto.setProductId(v.getProduct() != null ? v.getProduct().getId() : null);
	    dto.setImages(v.getImages());
	    return dto;
	}

	@Override
	public void deleteVariant(Long id) {
		Variant variant = variantRepository.findById(id).orElseThrow(() -> new RuntimeException("Variant not found"));
		// ✅ Detach from product to avoid foreign key reference
		variant.setProduct(null);
		variantRepository.delete(variant);
		variantRepository.flush(); 
	}
}

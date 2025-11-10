package com.orgo_basket.Product.service;

import com.orgo_basket.Product.dto.ProductDto;

import java.util.List;

import org.springframework.data.domain.Page;

public interface ProductService {
    ProductDto createProduct(ProductDto dto);
    ProductDto getProduct(Long id);
    Page<ProductDto> getProductsByCategory(Long categoryId, int page, int size);
    ProductDto updateProduct(Long id, ProductDto dto);
    void deleteProduct(Long id);
    
    Page<ProductDto> getAllProducts(int page, int size);
    
    List<ProductDto> getAllProducts();
	List<ProductDto> searchProducts(String query);

}

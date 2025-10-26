package com.orgo_basket.ProductSection.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.orgo_basket.CatergorySection.entity.Category;
import com.orgo_basket.CatergorySection.repository.CategoryRepository;
import com.orgo_basket.ProductSection.entity.Product;
import com.orgo_basket.ProductSection.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));
    }

    public Product createProduct(Product product) {
        if (product.getCategory() != null && product.getCategory().getId() != null) {
            Category category = categoryRepository.findById(product.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found with ID: " + product.getCategory().getId()));
            product.setCategory(category);
            product.setCategoryName(category.getName()); // ✅ Auto-fill category name
        }
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product productDetails) {
        Product existing = getProductById(id);

        existing.setName(productDetails.getName());
        existing.setPrice(productDetails.getPrice());
        existing.setOriginalPrice(productDetails.getOriginalPrice());
        existing.setRating(productDetails.getRating());
        existing.setImage(productDetails.getImage());
        existing.setStockQuantity(productDetails.getStockQuantity());
        existing.setBadge(productDetails.getBadge());
        existing.setDescription(productDetails.getDescription());

        if (productDetails.getCategory() != null && productDetails.getCategory().getId() != null) {
            Category category = categoryRepository.findById(productDetails.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found with ID: " + productDetails.getCategory().getId()));
            existing.setCategory(category);
            existing.setCategoryName(category.getName());
        }

        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}

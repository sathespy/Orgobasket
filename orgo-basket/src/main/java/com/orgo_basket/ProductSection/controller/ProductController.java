package com.orgo_basket.ProductSection.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.ProductSection.dto.ProductDTO;
import com.orgo_basket.ProductSection.entity.Product;
import com.orgo_basket.ProductSection.service.ProductService;

@CrossOrigin("*") // Allow React frontend access
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // ✅ Get all products
    @GetMapping
    public List<ProductDTO> getAllProducts() {
        return productService.getAllProducts();
    }

    // ✅ Get product by ID
    @GetMapping("/{id}")
    public ProductDTO getProductById(@PathVariable Long id) {
        return productService.getProductByIdDTO(id);
    }

    // ✅ Create product (supports JSON OR multipart form with image)
    @PostMapping(consumes = {"multipart/form-data"})
    public ProductDTO createProduct(
            @ModelAttribute Product product,
            @RequestPart(required = false) MultipartFile file) {

        Product saved = productService.createProduct(product, file);
        return new ProductDTO(saved);
    }

    // ✅ Update product (supports JSON OR multipart form with image)
    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public ProductDTO updateProduct(
            @PathVariable Long id,
            @ModelAttribute Product product,
            @RequestPart(required = false) MultipartFile file) {

        Product updated = productService.updateProduct(id, product, file);
        return new ProductDTO(updated);
    }

    // ✅ Delete product by ID
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
}

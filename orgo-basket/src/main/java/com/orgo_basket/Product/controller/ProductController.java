package com.orgo_basket.Product.controller;

import com.orgo_basket.Product.dto.ProductDto;
import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.service.ProductService;
import com.orgo_basket.Product.service.VariantService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final VariantService variantService;

    @PostMapping
    public ResponseEntity<ProductDto> create(@RequestBody ProductDto dto) {
        return ResponseEntity.ok(productService.createProduct(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id));
    }

    @GetMapping("/all")
    public ResponseEntity<Page<ProductDto>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productService.getAllProducts(page, size));
    }
    
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<Page<ProductDto>> listByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productService.getProductsByCategory(categoryId, page, size));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDto> update(@PathVariable Long id, @RequestBody ProductDto dto) {
        return ResponseEntity.ok(productService.updateProduct(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // Variant endpoints (nested under products)
    @PostMapping("/variants/{productId}")
    public ResponseEntity<VariantDto> createVariant(@PathVariable Long productId, @RequestBody VariantDto dto) {
        return ResponseEntity.ok(variantService.createVariant(productId, dto));
    }

    @GetMapping("/variants/{productId}")
    public ResponseEntity<List<VariantDto>> getVariants(@PathVariable Long productId) {
        return ResponseEntity.ok(variantService.getVariantsByProduct(productId));
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<VariantDto> getVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(variantService.getVariant(variantId));
    }

    @PutMapping("/variant/{variantId}")
    public ResponseEntity<VariantDto> updateVariant(@PathVariable Long variantId, @RequestBody VariantDto dto) {
        return ResponseEntity.ok(variantService.updateVariant(variantId, dto));
    }

    @DeleteMapping("/variant/{variantId}")
    public ResponseEntity<Void> deleteVariant(@PathVariable Long variantId) {
        variantService.deleteVariant(variantId);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping
    public ResponseEntity<List<ProductDto>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }
    
 // ✅ Check stock before checkout
    @GetMapping("/variant/{variantId}/stock")
    public ResponseEntity<Boolean> checkStock(
            @PathVariable Long variantId,
            @RequestParam int quantity
    ) {
        boolean available = variantService.isInStock(variantId, quantity);
        return ResponseEntity.ok(available);
    }

    // ✅ Deduct stock after successful order
    @PostMapping("/variant/{variantId}/reduce-stock")
    public ResponseEntity<Void> reduceStock(
            @PathVariable Long variantId,
            @RequestParam int quantity
    ) {
        variantService.reduceStock(variantId, quantity);
        return ResponseEntity.noContent().build();
    }

}

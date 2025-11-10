package com.orgo_basket.Product.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.dto.ProductDto;
import com.orgo_basket.Product.dto.VariantDto;
import com.orgo_basket.Product.service.ProductService;
import com.orgo_basket.Product.service.VariantService;

import lombok.RequiredArgsConstructor;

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
//    @PostMapping("/variants/{productId}")
//    public ResponseEntity<VariantDto> createVariant(@PathVariable Long productId, @RequestBody VariantDto dto) {
//        return ResponseEntity.ok(variantService.createVariant(productId, dto));
//    }
    

 // ✅ Create variant (multipart)
 @PostMapping(value = "/variants/{productId}", consumes = "multipart/form-data")
 public ResponseEntity<VariantDto> createVariant(
         @PathVariable Long productId,
         @RequestParam("variantName") String variantName,
         @RequestParam("price") double price,
         @RequestParam("mrp") double mrp,
         @RequestParam("stockQty") int stockQty,
         @RequestParam(value = "rating", required = false) Double rating,
         @RequestParam(value = "files", required = false) List<MultipartFile> files) {

     VariantDto dto = new VariantDto();
     dto.setVariantName(variantName);
     dto.setPrice(BigDecimal.valueOf(price));     // <-- convert to BigDecimal
     dto.setMrp(BigDecimal.valueOf(mrp));         // <-- convert to BigDecimal
     dto.setStockQty(stockQty);
     dto.setRating(rating != null ? rating : 0.0);

     return ResponseEntity.ok(variantService.createVariant(productId, dto, files));
 }


    @GetMapping("/variants/{productId}")
    public ResponseEntity<List<VariantDto>> getVariants(@PathVariable Long productId) {
        return ResponseEntity.ok(variantService.getVariantsByProduct(productId));
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<VariantDto> getVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(variantService.getVariant(variantId));
    }

//    @PutMapping("/variant/{variantId}")
//    public ResponseEntity<VariantDto> updateVariant(@PathVariable Long variantId, @RequestBody VariantDto dto) {
//        return ResponseEntity.ok(variantService.updateVariant(variantId, dto));
//    }

 // ✅ Update variant (multipart)
    @PutMapping(value = "/variant/{variantId}", consumes = "multipart/form-data")
    public ResponseEntity<VariantDto> updateVariant(
            @PathVariable Long variantId,
            @RequestParam("variantName") String variantName,
            @RequestParam("price") double price,
            @RequestParam("mrp") double mrp,
            @RequestParam("stockQty") int stockQty,
            @RequestParam(value = "rating", required = false) Double rating,
            @RequestParam(value = "files", required = false) List<MultipartFile> files) {

        VariantDto dto = new VariantDto();
        dto.setVariantName(variantName);
        dto.setPrice(BigDecimal.valueOf(price));     // <-- convert to BigDecimal
        dto.setMrp(BigDecimal.valueOf(mrp));         // <-- convert to BigDecimal
        dto.setStockQty(stockQty);
        dto.setRating(rating != null ? rating : 0.0);

        return ResponseEntity.ok(variantService.updateVariant(variantId, dto, files));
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
    
    @GetMapping("/search")
    public ResponseEntity<List<ProductDto>> searchProducts(@RequestParam String query) {
        List<ProductDto> results = productService.searchProducts(query);
        return ResponseEntity.ok(results);
    }


}

package com.orgo_basket.Product.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.dto.CategoryDto;
import com.orgo_basket.Product.service.CategoryService;

import lombok.RequiredArgsConstructor;
@RestController
@RequestMapping("/api/categories1")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ResponseEntity<CategoryDto> create(
            @RequestPart("category") CategoryDto dto,
            @RequestPart(value = "bannerFile", required = false) MultipartFile bannerFile) {
        return ResponseEntity.ok(categoryService.createCategory(dto, bannerFile));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoryDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getCategory(id));
    }

    @GetMapping
    public ResponseEntity<List<CategoryDto>> list() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryDto> update(
            @PathVariable Long id,
            @RequestPart("category") CategoryDto dto,
            @RequestPart(value = "bannerFile", required = false) MultipartFile bannerFile) {
        return ResponseEntity.ok(categoryService.updateCategory(id, dto, bannerFile));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}

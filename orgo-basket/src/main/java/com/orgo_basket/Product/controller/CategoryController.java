package com.orgo_basket.Product.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.service.CategoryService;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // ✅ Get all categories
    @GetMapping
    public List<Category> getAllCategories() {
        return categoryService.getAllCategories();
    }

    // ✅ Get one category
    @GetMapping("/{id}")
    public Category getCategory(@PathVariable Long id) {
        return categoryService.getCategoryById(id);
    }

    // ✅ Create category with optional image upload
    @PostMapping(consumes = "multipart/form-data")
    public Category createCategory(
            @RequestParam("name") String name,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return categoryService.createCategory(name, file);
    }

    // ✅ Update category
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public Category updateCategory(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return categoryService.updateCategory(id, name, file);
    }

    // ✅ Delete category
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok("Category deleted successfully");
    }
}

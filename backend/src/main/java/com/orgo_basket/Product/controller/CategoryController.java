package com.orgo_basket.Product.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.service.CategoryService;
import com.orgo_basket.service.FileStorageService;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;
    private final FileStorageService fileStorageService;

    // Get all categories with full image URLs
    @GetMapping
    public List<Category> getAllCategories() {
        List<Category> categories = categoryService.getAllCategories();
        return categories.stream().peek(c -> {
        	// Example in getAllCategories()
        	if (c.getImage() != null) {
        	    String url = ServletUriComponentsBuilder.fromCurrentContextPath()
        	            .path("/api/categories/file/")
        	            .path(c.getImage().replaceFirst("^/uploads/", "")) // remove /uploads/
        	            .toUriString();
        	    c.setImage(url);
        	}

        }).collect(Collectors.toList());
    }

    // Get one category
    @GetMapping("/{id}")
    public Category getCategory(@PathVariable Long id) {
        Category category = categoryService.getCategoryById(id);
        if (category.getImage() != null) {
            String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/api/categories/file/")
                    .path(category.getImage())
                    .toUriString();
            category.setImage(url);
        }
        return category;
    }

    // Create category
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Category> createCategory(
            @RequestParam("name") String name,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        Category category = categoryService.createCategory(name, file);
        if (category.getImage() != null) {
            String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/api/categories/file/")
                    .path(category.getImage())
                    .toUriString();
            category.setImage(url);
        }
        return ResponseEntity.ok(category);
    }

    // Update category
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        Category category = categoryService.updateCategory(id, name, file);
        if (category.getImage() != null) {
            String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/api/categories/file/")
                    .path(category.getImage())
                    .toUriString();
            category.setImage(url);
        }
        return ResponseEntity.ok(category);
    }

    // Delete category
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok("Category deleted successfully");
    }

    // Download category image
    @GetMapping("/file/{filename:.+}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String filename) {
        Resource resource = fileStorageService.loadFileAsResource(filename);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}

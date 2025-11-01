//package com.orgo_basket.CatergorySection.controller;
//
//import java.util.List;
//
//import org.springframework.dao.EmptyResultDataAccessException;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.DeleteMapping;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.PutMapping;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RequestParam;
//import org.springframework.web.bind.annotation.RestController;
//import org.springframework.web.multipart.MultipartFile;
//
//import com.orgo_basket.CatergorySection.entity.Category;
//import com.orgo_basket.CatergorySection.service.CategoryService;
//
//@RestController
//@CrossOrigin("*")
//@RequestMapping("/api/categories")
//public class CategoryController {
//
//    private final CategoryService categoryService;
//
//    public CategoryController(CategoryService categoryService) {
//        this.categoryService = categoryService;
//    }
//
//    @GetMapping
//    public List<Category> getAllCategories() {
//        return categoryService.getAllCategories();
//    }
//
//    // ✅ Create category with optional image upload
//    @PostMapping
//    public Category createCategory(
//            @RequestParam("name") String name,
//            @RequestParam(value = "link", required = false) String link,
//            @RequestParam(value = "file", required = false) MultipartFile file) {
//
//        Category category = new Category();
//        category.setName(name);
//        category.setLink(link);
//
//        return categoryService.createCategory(category, file);
//    }
//
//    // ✅ Update category with optional image upload
//    @PutMapping("/{id}")
//    public Category updateCategory(
//            @PathVariable Long id,
//            @RequestParam("name") String name,
//            @RequestParam(value = "link", required = false) String link,
//            @RequestParam(value = "file", required = false) MultipartFile file) {
//
//        Category category = new Category();
//        category.setName(name);
//        category.setLink(link);
//
//        return categoryService.updateCategory(id, category, file);
//    }
//
//    @DeleteMapping("/{id}")
//    public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
//        try {
//            categoryService.deleteCategory(id);
//            return ResponseEntity.ok("Category deleted successfully");
//        } catch (EmptyResultDataAccessException e) {
//            return ResponseEntity.status(404).body("Category not found with id: " + id);
//        } catch (Exception e) {
//            return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
//        }
//    }
//
//}

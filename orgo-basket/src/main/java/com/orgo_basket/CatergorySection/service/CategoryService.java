//package com.orgo_basket.CatergorySection.service;
//
//import java.util.List;
//
//import org.springframework.stereotype.Service;
//import org.springframework.web.multipart.MultipartFile;
//
//import com.orgo_basket.CatergorySection.entity.Category;
//import com.orgo_basket.CatergorySection.repository.CategoryRepository;
//import com.orgo_basket.service.FileStorageService;
//
//@Service
//public class CategoryService {
//
//    private final CategoryRepository categoryRepository;
//    private final FileStorageService fileStorageService;
//
//    public CategoryService(CategoryRepository categoryRepository, FileStorageService fileStorageService) {
//        this.categoryRepository = categoryRepository;
//        this.fileStorageService = fileStorageService;
//    }
//
//    // ✅ Get all categories
//    public List<Category> getAllCategories() {
//        return categoryRepository.findAll();
//    }
//
//    // ✅ Get category by ID
//    public Category getCategoryById(Long id) {
//        return categoryRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
//    }
//
//    public Category createCategory(Category category, MultipartFile file) {
//        if (file != null && !file.isEmpty()) {
//            try {
//                String fileName = fileStorageService.saveFile(file);
//                String fileUrl = "/uploads/" + fileName; // <-- Add URL path to serve files
//                category.setImage(fileUrl);
//            } catch (Exception e) {
//                throw new RuntimeException("Failed to upload file: " + e.getMessage());
//            }
//        }
//        return categoryRepository.save(category);
//    }
//
//    public Category updateCategory(Long id, Category category, MultipartFile file) {
//        Category existing = getCategoryById(id);
//
//        existing.setName(category.getName());
//        existing.setLink(category.getLink());
//
//        if (file != null && !file.isEmpty()) {
//            try {
//                if (existing.getImage() != null) {
//                    fileStorageService.deleteFile(existing.getImage().replace("/uploads/", ""));
//                }
//                String fileName = fileStorageService.saveFile(file);
//                String fileUrl = "/uploads/" + fileName;
//                existing.setImage(fileUrl);
//            } catch (Exception e) {
//                throw new RuntimeException("Failed to upload file: " + e.getMessage());
//            }
//        } else if (category.getImage() != null) {
//            existing.setImage(category.getImage());
//        }
//
//        return categoryRepository.save(existing);
//    }
//
//    public void deleteCategory(Long id) {
//        Category existing = getCategoryById(id); // <- Throws RuntimeException if not found
//        if (existing.getImage() != null) {
//            try {
//                fileStorageService.deleteFile(existing.getImage());
//            } catch (Exception e) {
//                System.err.println("Failed to delete image file: " + e.getMessage());
//            }
//        }
//        categoryRepository.deleteById(id);
//    }
//
//}

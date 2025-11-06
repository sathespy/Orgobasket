package com.orgo_basket.Product.service.imp1;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.repository.CategoryRepository;
import com.orgo_basket.Product.service.CategoryService;
import com.orgo_basket.service.FileStorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    @Override
    public Category createCategory(String name, MultipartFile file) {
        String fileUrl = null;
        if (file != null && !file.isEmpty()) {
            try {
                String fileName = fileStorageService.saveFile(file);
                // Prepend /uploads/ to match the frontend path
                fileUrl = "/uploads/" + fileName;
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload file: " + e.getMessage());
            }
        }
        Category category = Category.builder()
                .name(name)
                .image(fileUrl)
                .build();
        return categoryRepository.save(category);
    }
    
    @Override
    public Category updateCategory(Long id, String name, MultipartFile file) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        existing.setName(name);
        if (file != null && !file.isEmpty()) {
            // Delete old file if exists
            if (existing.getImage() != null) {
                fileStorageService.deleteFile(existing.getImage());
            }
            try {
                // Save new file and prepend /uploads/ to match frontend path
                String fileName = fileStorageService.saveFile(file);
                String fileUrl = "/uploads/" + fileName;
                existing.setImage(fileUrl);
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload file: " + e.getMessage());
            }
        }
        return categoryRepository.save(existing);
    }
    
    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
    }

    @Override
    public void deleteCategory(Long id) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (existing.getImage() != null) {
            fileStorageService.deleteFile(existing.getImage());
        }

        categoryRepository.deleteById(id);
    }
}

package com.orgo_basket.CatergorySection.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.orgo_basket.CatergorySection.entity.Category;
import com.orgo_basket.CatergorySection.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // ✅ Get all categories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // ✅ Get category by ID
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
    }

    // ✅ Create a new category
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    // ✅ Update an existing category
    public Category updateCategory(Long id, Category category) {
        Category existing = getCategoryById(id);
        existing.setName(category.getName());
        existing.setImage(category.getImage());
        existing.setLink(category.getLink());
        return categoryRepository.save(existing);
    }

    // ✅ Delete a category
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }
}

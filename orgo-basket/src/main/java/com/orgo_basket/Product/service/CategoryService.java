package com.orgo_basket.Product.service;

import java.util.List;
import org.springframework.web.multipart.MultipartFile;
import com.orgo_basket.Product.entity.Category;

public interface CategoryService {

    Category createCategory(String name, MultipartFile file);

    Category updateCategory(Long id, String name, MultipartFile file);

    List<Category> getAllCategories();

    Category getCategoryById(Long id);

    void deleteCategory(Long id);
}

package com.orgo_basket.Product.service;

import com.orgo_basket.Product.dto.CategoryDto;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

public interface CategoryService {
    CategoryDto createCategory(CategoryDto dto, MultipartFile bannerFile);
    CategoryDto getCategory(Long id);
    List<CategoryDto> getAllCategories();
    CategoryDto updateCategory(Long id, CategoryDto dto, MultipartFile bannerFile);
    void deleteCategory(Long id);
}

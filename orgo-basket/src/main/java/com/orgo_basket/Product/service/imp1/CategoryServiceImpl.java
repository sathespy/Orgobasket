package com.orgo_basket.Product.service.imp1;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.orgo_basket.Product.dto.CategoryDto;
import com.orgo_basket.Product.dto.ProductDto;
import com.orgo_basket.Product.entity.Category;
import com.orgo_basket.Product.repository.CategoryRepository;
import com.orgo_basket.Product.service.CategoryService;
import com.orgo_basket.service.FileStorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService; // inject your service

    @Override
    public CategoryDto createCategory(CategoryDto dto, MultipartFile bannerFile) {
        String bannerFilename = null;
        if (bannerFile != null && !bannerFile.isEmpty()) {
            bannerFilename = fileStorageService.saveFile(bannerFile);
        }

        Category category = Category.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .banner(bannerFilename)
                .build();

        category = categoryRepository.save(category);
        return toDto(category, false); // don't include products
    }

    @Override
    public CategoryDto getCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        return toDto(category, false); // products optional
    }

    @Override
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> toDto(c, false))
                .collect(Collectors.toList());
    }

    @Override
    public CategoryDto updateCategory(Long id, CategoryDto dto, MultipartFile bannerFile) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        category.setName(dto.getName());
        category.setDescription(dto.getDescription());

        if (bannerFile != null && !bannerFile.isEmpty()) {
            // delete old file if exists
            if (category.getBanner() != null) {
                fileStorageService.deleteFile(category.getBanner());
            }
            String bannerFilename = fileStorageService.saveFile(bannerFile);
            category.setBanner(bannerFilename);
        }

        category = categoryRepository.save(category);
        return toDto(category, false);
    }

    @Override
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (category.getBanner() != null) {
            fileStorageService.deleteFile(category.getBanner());
        }

        categoryRepository.deleteById(id);
    }

    private CategoryDto toDto(Category c, boolean includeProducts) {
        CategoryDto.CategoryDtoBuilder b = CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .description(c.getDescription())
                .banner(c.getBanner());

        if (includeProducts && c.getProducts() != null) {
            List<ProductDto> products = c.getProducts().stream().map(p -> ProductDto.builder()
                    .id(p.getId())
                    .name(p.getName())
                    .description(p.getDescription())
                    .section(p.getSection())
                    .isActive(p.getIsActive())
                    .categoryId(c.getId())
                    .build())
                .collect(Collectors.toList());
            b.products(products);
        }

        return b.build();
    }
}

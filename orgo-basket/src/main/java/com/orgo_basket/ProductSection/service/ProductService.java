//package com.orgo_basket.ProductSection.service;
//
//import java.util.List;
//
//import org.springframework.stereotype.Service;
//import org.springframework.web.multipart.MultipartFile;
//
//import com.orgo_basket.CatergorySection.entity.Category;
//import com.orgo_basket.CatergorySection.repository.CategoryRepository;
//import com.orgo_basket.ProductSection.dto.ProductDTO;
//import com.orgo_basket.ProductSection.entity.Product;
//import com.orgo_basket.ProductSection.repository.ProductRepository;
//import com.orgo_basket.service.FileStorageService;
//
//@Service
//public class ProductService {
//
//    private final ProductRepository productRepository;
//    private final CategoryRepository categoryRepository;
//    private final FileStorageService fileStorageService;
//
//    public ProductService(ProductRepository productRepository,
//                          CategoryRepository categoryRepository,
//                          FileStorageService fileStorageService) {
//        this.productRepository = productRepository;
//        this.categoryRepository = categoryRepository;
//        this.fileStorageService = fileStorageService;
//    }
//
//    // ✅ Get all products
//    public List<ProductDTO> getAllProducts() {
//        return productRepository.findAll()
//                .stream()
//                .map(ProductDTO::new)
//                .toList();
//    }
//
//    // ✅ Get product by ID
//    public ProductDTO getProductByIdDTO(Long id) {
//        Product product = getProductById(id);
//        return new ProductDTO(product);
//    }
//
//    private Product getProductById(Long id) {
//        return productRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));
//    }
//    
//    public List<ProductDTO> getProductsByCategoryId(Long categoryId) {
//        List<Product> products = productRepository.findByCategory_Id(categoryId);
//        return products.stream()
//                       .map(ProductDTO::new)
//                       .toList();
//    }
//
//
//    // ✅ Create product with optional image upload
//    public Product createProduct(Product product, MultipartFile file) {
//
//        // Handle category mapping
//        if (product.getCategory() != null && product.getCategory().getId() != null) {
//            Category category = categoryRepository.findById(product.getCategory().getId())
//                    .orElseThrow(() -> new RuntimeException("Category not found with ID: " + product.getCategory().getId()));
//            product.setCategory(category);
//            product.setCategoryName(category.getName());
//        }
//
//        // Handle file upload
//        if (file != null && !file.isEmpty()) {
//            try {
//                String fileName = fileStorageService.saveFile(file);
//                product.setImage("/uploads/" + fileName);
//            } catch (Exception e) {
//                throw new RuntimeException("Failed to upload file: " + e.getMessage());
//            }
//        }
//
//        return productRepository.save(product);
//    }
//
//    // ✅ Update product with optional image upload
//    public Product updateProduct(Long id, Product productDetails, MultipartFile file) {
//        Product existing = getProductById(id);
//
//        existing.setName(productDetails.getName());
//        existing.setPrice(productDetails.getPrice());
//        existing.setOriginalPrice(productDetails.getOriginalPrice());
//        existing.setRating(productDetails.getRating());
//        existing.setStockQuantity(productDetails.getStockQuantity());
//        existing.setBadge(productDetails.getBadge());
//        existing.setDescription(productDetails.getDescription());
//
//        // Update category
//        if (productDetails.getCategory() != null && productDetails.getCategory().getId() != null) {
//            Category category = categoryRepository.findById(productDetails.getCategory().getId())
//                    .orElseThrow(() -> new RuntimeException("Category not found with ID: " + productDetails.getCategory().getId()));
//            existing.setCategory(category);
//            existing.setCategoryName(category.getName());
//        }
//
//        // Handle image upload/update
//        if (file != null && !file.isEmpty()) {
//            try {
//                // Delete old image if exists
//                if (existing.getImage() != null) {
//                    fileStorageService.deleteFile(existing.getImage().replace("/uploads/", ""));
//                }
//
//                String fileName = fileStorageService.saveFile(file);
//                existing.setImage("/uploads/" + fileName);
//            } catch (Exception e) {
//                throw new RuntimeException("Failed to upload file: " + e.getMessage());
//            }
//        } else if (productDetails.getImage() != null) {
//            existing.setImage(productDetails.getImage());
//        }
//
//        return productRepository.save(existing);
//    }
//
//    // ✅ Delete product
//    public void deleteProduct(Long id) {
//        Product existing = getProductById(id);
//        if (existing.getImage() != null) {
//            try {
//                fileStorageService.deleteFile(existing.getImage().replace("/uploads/", ""));
//            } catch (Exception e) {
//                System.err.println("Failed to delete image file: " + e.getMessage());
//            }
//        }
//        productRepository.deleteById(id);
//    }
//}

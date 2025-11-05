//package com.orgo_basket.ProductSection.dto;
//
//import com.orgo_basket.ProductSection.entity.Product;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class ProductDTO {
//    private Long id;
//    private String name;
//    private Double price;
//    private Double originalPrice;
//    private Double rating;
//    private String image;
//    private Integer stockQuantity;
//    private String badge;
//    private String description;
//    private String categoryName;
//
//    // Constructor to convert from Product entity
//    public ProductDTO(Product product) {
//        this.id = product.getId();
//        this.name = product.getName();
//        this.price = product.getPrice();
//        this.originalPrice = product.getOriginalPrice();
//        this.rating = product.getRating();
//        this.image = product.getImage();
//        this.stockQuantity = product.getStockQuantity();
//        this.badge = product.getBadge();
//        this.description = product.getDescription();
//        this.categoryName = product.getCategoryName();
//    }
//}

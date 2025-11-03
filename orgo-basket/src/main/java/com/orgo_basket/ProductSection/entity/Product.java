
// package com.orgo_basket.ProductSection.entity;

// import com.fasterxml.jackson.annotation.JsonIgnore;
// import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
// import com.orgo_basket.CatergorySection.entity.Category;

// import jakarta.persistence.*;
// import lombok.*;

// @Entity
// @Table(name = "products")
// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// @Builder
// @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
// public class Product {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     private String name;
//     private Double price;
//     private Double originalPrice;
//     private Double rating;
//     private String image;
//     private Integer stockQuantity;
//     private String badge; // e.g., "20% OFF"

//     @Column(length = 1000)
//     private String description;

//     // ✅ Extra column for quick reference
//     private String categoryName;

//     // ✅ Each product belongs to one category
//     @ManyToOne(fetch = FetchType.LAZY)
//     @JoinColumn(name = "category_id")
//     @JsonIgnore 
//     private Category category;
    
// }

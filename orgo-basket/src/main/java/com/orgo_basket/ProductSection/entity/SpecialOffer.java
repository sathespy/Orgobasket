// package com.orgo_basket.ProductSection.entity;

// import jakarta.persistence.*;
// import lombok.*;

// @Entity
// @Table(name = "special_offers")
// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// @Builder
// public class SpecialOffer {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     // ✅ Offer belongs to an existing product
//     @ManyToOne(fetch = FetchType.EAGER)
//     @JoinColumn(name = "product_id", nullable = false)
//     private Product product;

//     private Double actualPrice;
//     private Double offerPrice;
//     private Double minCartValue;
//     private Boolean active = true;
// }

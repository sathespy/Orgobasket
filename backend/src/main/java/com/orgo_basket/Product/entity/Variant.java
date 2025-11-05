package com.orgo_basket.Product.entity;

import java.math.BigDecimal;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "variants")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Variant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String variantName; // e.g., "100g", "250g"

    @Column(scale = 2, precision = 10)
    private BigDecimal price;

    @Column(scale = 2, precision = 10)
    private BigDecimal mrp;

    private Integer stockQty;

    private Double rating;

    // Images stored as list of URLs using ElementCollection
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "variant_images",
        joinColumns = @JoinColumn(name = "variant_id")
    )
    @Column(name = "image_url")
    private List<String> images;

    // Many variants -> One product
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Product product;
}

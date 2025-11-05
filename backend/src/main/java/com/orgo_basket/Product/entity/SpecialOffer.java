package com.orgo_basket.Product.entity;

import java.math.BigDecimal;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "special_offers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpecialOffer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Offer is linked to a product
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
        name = "product_id",
        referencedColumnName = "id",
        foreignKey = @ForeignKey(name = "fk_special_offer_product", foreignKeyDefinition = "FOREIGN KEY (product_id) REFERENCES products1(id)")
    )
    private Product product;


    // Offer is also linked to a variant
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "variant_id", nullable = false)
    private Variant variant;

    private BigDecimal actualPrice;
    private Double offerPrice;
    private Double minCartValue;
    private Boolean active = true;
}

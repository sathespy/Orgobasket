package com.orgo_basket.CatergorySection.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categories")
@Data                 // Generates getters, setters, toString, equals, hashCode
@NoArgsConstructor     // Generates no-args constructor
@AllArgsConstructor    // Generates all-args constructor
@Builder              // Optional: allows builder pattern
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "products"})
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String image;
    private String link;
}
package com.orgo_basket.banner.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "banners")
public class Banner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String subtitle;

   
    private String image;  

    //private String color;

   // private boolean isActive = true;
    
    @Column(name = "redirect_to")
    private Long redirectTo;

    @Column(name = "display_order")
    private int order;
}

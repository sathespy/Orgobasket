package com.orgo_basket.User;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Getter
@Setter
@Entity
@Data
@Table(name = "users", indexes = {
    @Index(columnList = "email", name = "idx_users_email"),
    @Index(columnList = "phone", name = "idx_users_phone")
})
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String phone;
    private String password;
    private LocalDateTime joinDate;
    

    private boolean verified = false;

    private String otp;
    private LocalDateTime otpExpiry;

    private String dob;

    @Column(length = 1000)
    private String address;

    private Double walletBalance ;

    @Column(nullable = false)
    private boolean isActive = true; // or false depending on your logic

    
    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    
    @Column(name = "alt_phone")
    private String altPhone;
}

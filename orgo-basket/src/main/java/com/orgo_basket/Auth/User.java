package com.orgo_basket.Auth;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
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

    private boolean verified = false;

    private String otp;
    private LocalDateTime otpExpiry;

    private String dob;

    // Keep address as a single field (can store multiple as comma-separated or JSON string if needed)
    @Column(length = 1000)
    private String address;

    private Double walletBalance ;
}

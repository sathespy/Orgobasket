package com.orgo_basket.Auth;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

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
    private String email;   // nullable if registering by phone? but we'll require email in this design
    private String phone;
    private String password; // BCrypt hashed

    private boolean verified = false; // becomes true after OTP verify

    private String otp; // store current OTP (hashed optional). For simplicity stored plain here (short-lived)
    private LocalDateTime otpExpiry;

    private String dob; // store as String or LocalDate depending on preference

    // getters & setters (or Lombok @Data)
    // constructors ...
}

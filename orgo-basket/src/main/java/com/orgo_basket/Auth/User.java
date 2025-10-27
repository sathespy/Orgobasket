package com.orgo_basket.Auth;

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
    private String email;   // nullable if registering by phone? but we'll require email in this design
    private String phone;
    private String password; // BCrypt hashed

    private boolean verified = false; // becomes true after OTP verify

    private String otp; // store current OTP (hashed optional). For simplicity stored plain here (short-lived)
    private LocalDateTime otpExpiry;

    private String dob; // store as String or LocalDate depending on preference

    public User(Long id, String name, String email, String phone, String password, boolean verified, String otp, LocalDateTime otpExpiry, String dob) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.password = password;
        this.verified = verified;
        this.otp = otp;
        this.otpExpiry = otpExpiry;
        this.dob = dob;
    }

    public User() {
    }

//    public Long getId() {
//        return id;
//    }
//
//    public void setId(Long id) {
//        this.id = id;
//    }
//
//    public String getName() {
//        return name;
//    }
//
//    public void setName(String name) {
//        this.name = name;
//    }
//
//    public String getEmail() {
//        return email;
//    }
//
//    public void setEmail(String email) {
//        this.email = email;
//    }
//
//    public String getPhone() {
//        return phone;
//    }
//
//    public void setPhone(String phone) {
//        this.phone = phone;
//    }
//
//    public String getPassword() {
//        return password;
//    }
//
//    public void setPassword(String password) {
//        this.password = password;
//    }
//
//    public boolean isVerified() {
//        return verified;
//    }
//
//    public void setVerified(boolean verified) {
//        this.verified = verified;
//    }
//
//    public String getOtp() {
//        return otp;
//    }
//
//    public void setOtp(String otp) {
//        this.otp = otp;
//    }
//
//    public LocalDateTime getOtpExpiry() {
//        return otpExpiry;
//    }
//
//    public void setOtpExpiry(LocalDateTime otpExpiry) {
//        this.otpExpiry = otpExpiry;
//    }
//
//    public String getDob() {
//        return dob;
//    }
//
//    public void setDob(String dob) {
//        this.dob = dob;
//    }
}

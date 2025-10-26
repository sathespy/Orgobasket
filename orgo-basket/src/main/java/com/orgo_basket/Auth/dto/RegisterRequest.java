package com.orgo_basket.Auth.dto;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    private String name;
    private String dob;
    private String email;
    private String phone;
    private String password;
    private String confirmPassword;
    // getters setters
}

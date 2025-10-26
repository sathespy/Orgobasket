package com.orgo_basket.Auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class OtpVerifyRequest {
    private String emailOrPhone;
    private String otp;
    // getters setters
}

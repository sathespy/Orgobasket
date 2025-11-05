package com.orgo_basket.admin.entity;

import lombok.Data;

@Data
public class AdminLoginRequest {
    private String mail;
    private String pass;
}

package com.orgo_basket.Auth;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.Auth.dto.ApiResponse;
import com.orgo_basket.Auth.dto.LoginRequest;
import com.orgo_basket.Auth.dto.OtpVerifyRequest;
import com.orgo_basket.Auth.dto.RegisterRequest;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000") // allow React dev server
public class AuthController {

    private final UserService userService;
    @Autowired
    public AuthController(UserService svc) { this.userService = svc; }

    @PostMapping("/register")
    public ApiResponse register(@RequestBody RegisterRequest req) {
        return userService.register(req);
    }

    @PostMapping("/verify-otp")
    public ApiResponse verifyOtp(@RequestBody OtpVerifyRequest req) {
        return userService.verifyOtp(req);
    }

    @PostMapping("/login")
    public ApiResponse login(@RequestBody LoginRequest req) {
        return userService.login(req);
    }
}

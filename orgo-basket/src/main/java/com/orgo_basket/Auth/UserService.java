package com.orgo_basket.Auth;

import java.time.LocalDateTime;

import java.util.Optional;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.orgo_basket.Auth.dto.ApiResponse;
import com.orgo_basket.Auth.dto.LoginRequest;
import com.orgo_basket.Auth.dto.OtpVerifyRequest;
import com.orgo_basket.Auth.dto.RegisterRequest;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Autowired
    public UserService(UserRepository repo) { this.userRepository = repo; }

    public ApiResponse register(RegisterRequest req) {
        // basic checks
        if (!req.getPassword().equals(req.getConfirmPassword())) {
            return new ApiResponse(false, "Passwords do not match", null);
        }
        if (req.getEmail() != null && userRepository.findByEmail(req.getEmail()).isPresent()) {
            return new ApiResponse(false, "Email already in use", null);
        }
        if (req.getPhone() != null && userRepository.findByPhone(req.getPhone()).isPresent()) {
            return new ApiResponse(false, "Phone already in use", null);
        }

        User u = new User();
        u.setName(req.getName());
        u.setDob(req.getDob());
        u.setEmail(req.getEmail());
        u.setPhone(req.getPhone());
        u.setPassword(passwordEncoder.encode(req.getPassword()));

        // generate OTP
        String otp = generateSixDigitOtp();
        u.setOtp(otp);
        u.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
        u.setVerified(false);

        userRepository.save(u);

        // Send OTP back in response for frontend popup (in real app send via SMS/Email)
        return new ApiResponse(true, "Registered. OTP sent (for demo returned in response).", otp);
    }

    public ApiResponse verifyOtp(OtpVerifyRequest req) {
        Optional<User> opt = userRepository.findByEmail(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()));

        if (opt.isEmpty()) {
            return new ApiResponse(false, "User not found", null);
        }

        User u = opt.get();
        if (u.getOtp() == null || u.getOtpExpiry() == null || LocalDateTime.now().isAfter(u.getOtpExpiry())) {
            return new ApiResponse(false, "OTP expired or not found", null);
        }
        if (!u.getOtp().equals(req.getOtp())) {
            return new ApiResponse(false, "Invalid OTP", null);
        }

        u.setVerified(true);
        u.setOtp(null);
        u.setOtpExpiry(null);
        userRepository.save(u);

        return new ApiResponse(true, "OTP verified", null);
    }

    public ApiResponse login(LoginRequest req) {
        Optional<User> opt = userRepository.findByEmail(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()));

        if (opt.isEmpty()) return new ApiResponse(false, "Invalid credentials", null);

        User u = opt.get();
        if (!passwordEncoder.matches(req.getPassword(), u.getPassword())) {
            return new ApiResponse(false, "Invalid credentials", null);
        }
        if (!u.isVerified()) {
            return new ApiResponse(false, "Account not verified (OTP)", null);
        }

        // For simplicity, return success + user id or basic info (in real app return JWT)
        return new ApiResponse(true, "Login successful", u.getId());
    }

    private String generateSixDigitOtp() {
        Random r = new Random();
        int num = 100_000 + r.nextInt(900_000);
        return String.valueOf(num);
    }
}

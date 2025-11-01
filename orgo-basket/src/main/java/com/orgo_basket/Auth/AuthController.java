package com.orgo_basket.Auth;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.orgo_basket.Auth.dto.*;
import com.orgo_basket.config.JwtUtil;
import com.orgo_basket.User.User;
import com.orgo_basket.User.UserDataService;
import com.orgo_basket.User.UserService;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final UserDataService userDataService;

    @Autowired
    private JwtUtil jwtUtil;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @Autowired
    public AuthController(UserService svc, UserDataService userDataService) {
        this.userService = svc;
        this.userDataService = userDataService;
    }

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

    // Profile APIs
    @GetMapping("/profile/{userId}")
    public ApiResponse getProfile(@PathVariable Long userId) {
        return userService.getUserProfile(userId);
    }

//    @PutMapping("/profile/{userId}")
//    public ApiResponse updateProfile(@PathVariable Long userId, @RequestBody UserProfileResponse req) {
//        return userService.updateUserProfile(userId, req);
//    }

    // Wallet update API
    @PutMapping("/wallet/{userId}/add")
    public ApiResponse addWalletBalance(@PathVariable Long userId, @RequestParam Double amount) {
        return userService.addWalletBalance(userId, amount);
    }

    // Address management APIs
    @PutMapping("/address/{userId}")
    public ApiResponse updateAddress(@PathVariable Long userId, @RequestBody String newAddress) {
        return userService.updateAddress(userId, newAddress);
    }

    @DeleteMapping("/address/{userId}")
    public ApiResponse deleteAddress(@PathVariable Long userId) {
        return userService.deleteAddress(userId);
    }

    // ✅ NEW ENDPOINT: Fetch all user-related data (orders, wishlist, addresses, invoices)
    @GetMapping("/userdata/{userId}")
    public Map<String, Object> getUserData(@PathVariable Long userId) {
        return userDataService.getUserData(userId);
    }
    
//    @PutMapping("/password/{userId}")
//    public ApiResponse changePassword(@PathVariable Long userId, @RequestBody ChangePasswordRequest req) {
//        return userService.changePassword(userId, req);
//    }
    
    @GetMapping("/allusers")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }


}

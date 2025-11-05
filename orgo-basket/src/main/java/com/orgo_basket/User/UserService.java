package com.orgo_basket.User;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.orgo_basket.Auth.dto.*;
import com.orgo_basket.Auth.service.JwtService;

@Service
public class UserService {

    @Autowired
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository repo) { this.userRepository = repo; }

    // ✅ Existing methods remain unchanged...
    @Autowired
    private JwtService jwtService; // ✅ Spring will inject it

    public ApiResponse getUserProfile(Long userId) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();
        UserProfileResponse resp = new UserProfileResponse(
            u.getId(),
            u.getName(),
            u.getEmail(),
            u.getPhone(),
            u.getDob(),
            u.getAddress(),
            u.getWalletBalance()
        );

        return new ApiResponse(true, "Profile fetched", resp);
    }

    public User updateUserDetails(Long id, UserUpdateRequest req) {
        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            throw new RuntimeException("User not found with ID: " + id);
        }

        User user = optionalUser.get();

        // ✅ Update only fields provided in the request
        if (req.getName() != null) user.setName(req.getName());
        if (req.getEmail() != null) user.setEmail(req.getEmail());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        if (req.getAddress() != null) user.setAddress(req.getAddress());

        return userRepository.save(user);
    }
    
    public ApiResponse updateUserProfile(Long userId, UserProfileResponse updateReq) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();
        u.setName(updateReq.getName());
        u.setEmail(updateReq.getEmail());
        u.setPhone(updateReq.getPhone());
        u.setDob(updateReq.getDob());
        u.setAddress(updateReq.getAddress());
        userRepository.save(u);

        return new ApiResponse(true, "Profile updated successfully", updateReq);
    }

    // ✅ Add wallet money
    public ApiResponse addWalletBalance(Long userId, Double amount) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();
        double updatedBalance = (u.getWalletBalance() == null ? 0.0 : u.getWalletBalance()) + amount;
        u.setWalletBalance(updatedBalance);
        userRepository.save(u);

        return new ApiResponse(true, "Wallet balance updated", updatedBalance);
    }

    // ✅ Update address
    public ApiResponse updateAddress(Long userId, String newAddress) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();
        u.setAddress(newAddress);
        userRepository.save(u);

        return new ApiResponse(true, "Address updated successfully", newAddress);
    }

    // ✅ Delete address
    public ApiResponse deleteAddress(Long userId) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();
        u.setAddress(null);
        userRepository.save(u);

        return new ApiResponse(true, "Address deleted successfully", null);
    }
    
    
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
        u.setWalletBalance(0.0);
        u.setJoinDate(LocalDateTime.now());
        u.setAltPhone(req.getAltPhone());
        u.setIsActive(true);

        // generate OTP
        String otp = generateSixDigitOtp();
        u.setOtp(otp);
        u.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
        u.setVerified(false);

        // save user to get the generated ID
        userRepository.save(u);

        // ✅ include both OTP and userId in response
        Map<String, Object> data = new HashMap<>();
        data.put("otp", otp);
        data.put("userId", u.getId());

        return new ApiResponse(true, "Registered. OTP sent (for demo returned in response).", data);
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


 // ✅ Login with JWT token generation
    public ApiResponse login(LoginRequest req) {
        Optional<User> opt = userRepository.findByEmail(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()));

        if (opt.isEmpty())
            return new ApiResponse(false, "Invalid credentials", null);

        User u = opt.get();

        if (!passwordEncoder.matches(req.getPassword(), u.getPassword())) {
            return new ApiResponse(false, "Invalid credentials", null);
        }

        if (!u.isVerified()) {
            return new ApiResponse(false, "Account not verified (OTP)", null);
        }

        if (!u.isActive()) {
            return new ApiResponse(false, "Your Account is blocked⚠️⚠️⚠️", null);
        }

        // ✅ Use fully qualified Spring Security User class
        org.springframework.security.core.userdetails.User userDetails =
                new org.springframework.security.core.userdetails.User(
                        u.getEmail() != null ? u.getEmail() : u.getPhone(),
                        u.getPassword(),
                        new ArrayList<>()
                );

        // ✅ Add custom claims (optional)
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", u.getId());
        extraClaims.put("email", u.getEmail());
        extraClaims.put("phone", u.getPhone());

        // ✅ Generate JWT token using your JwtService
        String jwtToken = jwtService.generateToken(extraClaims, userDetails);

        // ✅ Create response object
        Map<String, Object> data = new HashMap<>();
        data.put("token", jwtToken);
        data.put("userId", u.getId());
        data.put("name", u.getName());
        data.put("email", u.getEmail());
        data.put("phone", u.getPhone());
        

        return new ApiResponse(true, "Login successful", data);
    }


    private String generateSixDigitOtp() {
        Random r = new Random();
        int num = 100_000 + r.nextInt(900_000);
        return String.valueOf(num);
    }
    
 // ✅ Change password (requires old + new)
    public ApiResponse changePassword(Long userId, ChangePasswordRequest req) {
        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) return new ApiResponse(false, "User not found", null);

        User u = opt.get();

        // Verify old password
        if (!passwordEncoder.matches(req.getOldPassword(), u.getPassword())) {
            return new ApiResponse(false, "Old password is incorrect", null);
        }

        // Set new password
        u.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(u);

        return new ApiResponse(true, "Password updated successfully", null);
    }
    
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public String blockUser(Long id) {
        Optional<User> blockU = userRepository.findById(id);
        User u = blockU.get();
        u.setActive(false);
        userRepository.save(u);
        return u.getName()+" Blocked Succesflly";
    }

    public String unblockUser(Long id) {
       Optional<User> unblockU = userRepository.findById(id);
       User u = unblockU.get();
       u.setActive(true);
       userRepository.save(u);
       return u.getName() + " Unblocked Successfully";
    }
}
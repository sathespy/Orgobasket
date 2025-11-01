package com.orgo_basket.User;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.orgo_basket.Address.Address;
import com.orgo_basket.Address.AddressRepository;
import com.orgo_basket.Invoice.InvoiceRepository;
import com.orgo_basket.Wishlist.WishlistRepository;
import com.orgo_basket.order.repository.OrderRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserDataService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepo;
    private final WishlistRepository wishlistRepo;
    private final AddressRepository addressRepo;
    private final InvoiceRepository invoiceRepo;

    // 🟢 Fetch All User Data
    public Map<String, Object> getUserData(Long userId) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        result.put("success", true);
        result.put("user", user);
        result.put("walletBalance", user.getWalletBalance());
        result.put("orders", orderRepo.findByUserId(userId));
        result.put("wishlist", wishlistRepo.findByUserId(userId));
        result.put("addresses", addressRepo.findByUserId(userId));
        result.put("invoices", invoiceRepo.findByUserId(userId));

        return result;
    }

    // 🟢 Wallet Update
    public Map<String, Object> updateWalletBalance(Long userId, Double amount) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        // ✅ Handle null wallet safely
        double currentBalance = user.getWalletBalance() != null ? user.getWalletBalance() : 0.0;
        double newBalance = currentBalance + amount;

        user.setWalletBalance(newBalance);
        userRepository.save(user);

        result.put("success", true);
        result.put("message", "Wallet updated successfully");
        result.put("walletBalance", newBalance);

        return result;
    }

    // 🟢 Add or Update Address
    public Map<String, Object> updateAddress(Long userId, Address newAddress) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        newAddress.setUser(user);
        addressRepo.save(newAddress);

        result.put("success", true);
        result.put("message", "Address saved successfully");
        result.put("addresses", addressRepo.findByUserId(userId));

        return result;
    }

    // 🟢 Delete Address
    public Map<String, Object> deleteAddress(Long userId, Long addressId) {
        Map<String, Object> result = new HashMap<>();
        Address address = addressRepo.findById(addressId).orElse(null);

        if (address == null || !address.getUser().getId().equals(userId)) {
            result.put("success", false);
            result.put("message", "Address not found or not owned by user");
            return result;
        }

        addressRepo.deleteById(addressId);

        result.put("success", true);
        result.put("message", "Address deleted successfully");
        result.put("addresses", addressRepo.findByUserId(userId));

        return result;
    }

    @Transactional
    public ResponseEntity<?> deleteUser(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("User not found");
        }
        invoiceRepo.deleteByUserId(userId);
        orderRepo.deleteByUserId(userId);
        addressRepo.deleteByUserId(userId);
        userRepository.deleteById(userId);
        return ResponseEntity.ok("User deleted successfully");
    }
}

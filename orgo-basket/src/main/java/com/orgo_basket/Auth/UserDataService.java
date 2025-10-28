package com.orgo_basket.Auth;

import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.orgo_basket.order.repository.OrderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserDataService {

    private final UserRepository userRepository; // from your Auth package
    private final OrderRepository orderRepo;
    private final WishlistRepository wishlistRepo;
    private final AddressRepository addressRepo;
    private final InvoiceRepository invoiceRepo;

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
}


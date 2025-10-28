package com.orgo_basket.Auth;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.repository.OrderRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class UserController {

    private final UserDataService userDataService;
    private final OrderRepository orderRepo;
    private final WishlistRepository wishlistRepo;
    private final AddressRepository addressRepo;
    private final InvoiceRepository invoiceRepo;

    // 🟢 Fetch all data at once
    @GetMapping("/{userId}/getAll")
    public ResponseEntity<?> getAllUserData(@PathVariable Long userId) {
        return ResponseEntity.ok(userDataService.getUserData(userId));
    }

    // 🟢 Orders
    @GetMapping("/{userId}/orders")
    public List<OrderEntity> getOrders(@PathVariable Long userId) {
        return orderRepo.findByUserId(userId);
    }

    // 🟢 Wishlist
    @GetMapping("/{userId}/wishlist")
    public List<Wishlist> getWishlist(@PathVariable Long userId) {
        return wishlistRepo.findByUserId(userId);
    }

    // 🟢 Addresses
    @GetMapping("/{userId}/addresses")
    public List<Address> getAddresses(@PathVariable Long userId) {
        return addressRepo.findByUserId(userId);
    }

    // 🟢 Invoices
    @GetMapping("/{userId}/invoices")
    public List<Invoice> getInvoices(@PathVariable Long userId) {
        return invoiceRepo.findByUserId(userId);
    }
    

    
}


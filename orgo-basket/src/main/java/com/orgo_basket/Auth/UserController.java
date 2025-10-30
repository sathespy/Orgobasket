package com.orgo_basket.Auth;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.repository.OrderRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class UserController {

    private final UserDataService userDataService;
    private final UserRepository userRepository;
    private final OrderRepository orderRepo;
    private final WishlistRepository wishlistRepo;
    private final AddressRepository addressRepo;
    private final InvoiceRepository invoiceRepo;

    // 🟢 Fetch all data at once
    @GetMapping("/{userId}/getAll")
    public ResponseEntity<?> getAllUserData(@PathVariable Long userId) {
        return ResponseEntity.ok(userDataService.getUserData(userId));
    }

    @GetMapping("/all")
    public List<User> getMethodName() {
        return userRepository.findAll(); 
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

    // 🟢 Wallet — Add or Update Balance
    @PutMapping("/{userId}/wallet")
    public ResponseEntity<?> updateWallet(@PathVariable Long userId, @RequestParam Double amount) {
        return ResponseEntity.ok(userDataService.updateWalletBalance(userId, amount));
    }

    // 🟢 Address — Update
    @PutMapping("/{userId}/address")
    public ResponseEntity<?> updateAddress(@PathVariable Long userId, @RequestBody Address newAddress) {
        return ResponseEntity.ok(userDataService.updateAddress(userId, newAddress));
    }

    // 🟢 Address — Delete
    @DeleteMapping("/{userId}/address/{addressId}")
    public ResponseEntity<?> deleteAddress(@PathVariable Long userId, @PathVariable Long addressId) {
        return ResponseEntity.ok(userDataService.deleteAddress(userId, addressId));
    }
}

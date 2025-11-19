package com.orgo_basket.User;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.orgo_basket.Address.Address;
import com.orgo_basket.Address.AddressRepository;
import com.orgo_basket.Invoice.Invoice;
import com.orgo_basket.Invoice.InvoiceRepository;
import com.orgo_basket.Wishlist.Wishlist;
import com.orgo_basket.Wishlist.WishlistRepository;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.repository.OrderRepository;

import lombok.RequiredArgsConstructor;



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
    private final UserService userService;

    @GetMapping("/{userId}/getAll")
    public ResponseEntity<?> getAllUserData(@PathVariable Long userId) {
        return ResponseEntity.ok(userDataService.getUserData(userId));
    }
    
    @GetMapping("/{userId}/orders")
    public List<OrderEntity> getOrders(@PathVariable Long userId) {
        return orderRepo.findByUserId(userId);
    }

    @GetMapping("/{userId}/wishlist")
    public List<Wishlist> getWishlist(@PathVariable Long userId) {
        return wishlistRepo.findByUserId(userId);
    }

    @GetMapping("/{userId}/addresses")
    public List<Address> getAddresses(@PathVariable Long userId) {
        return addressRepo.findByUserId(userId);
    }
    
    @PostMapping("/{userId}/wallet/pay")
    public ResponseEntity<?> payUsingWallet(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> finalOrder) {
        return ResponseEntity.ok(userDataService.payUsingWallet(userId, finalOrder));
    }

    
    @GetMapping("/{userId}/invoices")
    public List<Invoice> getInvoices(@PathVariable Long userId) {
        return invoiceRepo.findByUserId(userId);
    }

    @PutMapping("/{userId}/wallet")
    public ResponseEntity<?> updateWallet(@PathVariable Long userId, @RequestParam Double amount) {
        return ResponseEntity.ok(userDataService.updateWalletBalance(userId, amount));
    }

    @PutMapping("/{userId}/address")
    public ResponseEntity<?> updateAddress(@PathVariable Long userId, @RequestBody Address newAddress) {
        return ResponseEntity.ok(userDataService.updateAddress(userId, newAddress));
    }

    @DeleteMapping("/{userId}/address/{addressId}")
    public ResponseEntity<?> deleteAddress(@PathVariable Long userId, @PathVariable Long addressId) {
        return ResponseEntity.ok(userDataService.deleteAddress(userId, addressId));
    }

    @GetMapping("/all")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateUserDetails(@PathVariable Long id, @RequestBody UserUpdateRequest req) {
        try {
            User updatedUser = userService.updateUserDetails(id, req);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userDataService.deleteUser(id);
    }

    @PutMapping("block/{id}")
    public String blockUser(@PathVariable Long id) {
       return userService.blockUser(id);
    }

    @PutMapping("unblock/{id}")
    public String unblockUser(@PathVariable Long id) {
       return userService.unblockUser(id);
    }
    
    @PostMapping("/{userId}/wishlist/toggle")
    public ResponseEntity<?> toggleWishlist(
            @PathVariable Long userId,
            @RequestBody Map<String, Long> payload) {

        Long productId = payload.get("productId");
        if (productId == null) {
            return ResponseEntity.badRequest().body("productId is required");
        }

        Wishlist existing = wishlistRepo.findByUserIdAndProductId(userId, productId);

        if (existing != null) {
            wishlistRepo.delete(existing);
            return ResponseEntity.ok(Map.of("message", "Removed from wishlist"));
        } else {
            Wishlist newWishlist = new Wishlist();
            newWishlist.setUserId(userId);
            newWishlist.setProductId(productId);
            wishlistRepo.save(newWishlist);
            return ResponseEntity.ok(Map.of("message", "Added to wishlist"));
        }
    }

}

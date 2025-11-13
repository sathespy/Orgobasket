package com.orgo_basket.User;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.orgo_basket.Address.Address;
import com.orgo_basket.Address.AddressRepository;
import com.orgo_basket.Invoice.InvoiceRepository;
import com.orgo_basket.Wishlist.WishlistRepository;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.entity.OrderStatus;
import com.orgo_basket.order.repository.OrderRepository;

import jakarta.transaction.Transactional;

@Service
public class UserDataService {

    private final UserRepository userRepository;
    private final WishlistRepository wishlistRepo;
    private final AddressRepository addressRepo;
    private final InvoiceRepository invoiceRepo;
    private final OrderRepository orderRepo;

    public UserDataService(UserRepository userRepository,
                           WishlistRepository wishlistRepo,
                           AddressRepository addressRepo,
                           InvoiceRepository invoiceRepo,
                           OrderRepository orderRepo) {
        this.userRepository = userRepository;
        this.wishlistRepo = wishlistRepo;
        this.addressRepo = addressRepo;
        this.invoiceRepo = invoiceRepo;
        this.orderRepo = orderRepo;
    }

    // 🟢 Get User Info (basic structure)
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
        result.put("addresses", addressRepo.findByUserId(userId));
        result.put("wishlist", wishlistRepo.findByUserId(userId));
        return result;
    }

    // 🟢 Wallet Payment + Order Creation
    @Transactional
    public Map<String, Object> payUsingWallet(Long userId, Map<String, Object> orderPayload) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        Double amountToPay = ((Number) orderPayload.getOrDefault("amountPaid", 0.0)).doubleValue();
        if (amountToPay <= 0) {
            result.put("success", false);
            result.put("message", "Invalid payment amount");
            return result;
        }

        double currentBalance = user.getWalletBalance() != null ? user.getWalletBalance() : 0.0;
        if (currentBalance < amountToPay) {
            result.put("success", false);
            result.put("message", "Insufficient wallet balance");
            result.put("walletBalance", currentBalance);
            return result;
        }

        // Deduct wallet
        double newBalance = currentBalance - amountToPay;
        user.setWalletBalance(newBalance);
        userRepository.save(user);

        // ===== Create OrderEntity =====
        OrderEntity newOrder = new OrderEntity();

        // Generate custom order ID (e.g., 5-digit numeric string)
        String generatedOrderId = String.format("%05d", (int) (Math.random() * 100000));
        newOrder.setOrderId(generatedOrderId);

        newOrder.setUser(user);
        newOrder.setCustomerName((String) orderPayload.get("name"));
        newOrder.setCustomerEmail((String) orderPayload.get("email"));
        newOrder.setCustomerPhone((String) orderPayload.get("phone"));
        newOrder.setAddress((String) orderPayload.get("address"));
        newOrder.setCity((String) orderPayload.get("city"));
        newOrder.setZipCode((String) orderPayload.get("zipCode"));

        newOrder.setOrderStatus(OrderStatus.SHIPPED);
        newOrder.setPaymentMethod("Wallet");
        newOrder.setPaymentStatus("PAID");
        newOrder.setAmountPaid(amountToPay);
        newOrder.setTotalAmount(amountToPay);
        newOrder.setOrderDate(LocalDate.now());

        // Items
        List<Map<String, Object>> items = (List<Map<String, Object>>) orderPayload.get("items");
        if (items != null && !items.isEmpty()) {
            List<OrderEntity.OrderItem> orderItems = items.stream().map(itemMap -> {
                OrderEntity.OrderItem item = new OrderEntity.OrderItem();
                item.setProductId(((Number) itemMap.getOrDefault("productId", 0)).longValue());
                item.setVariantId(((Number) itemMap.getOrDefault("variantId", 0)).longValue());
                item.setName((String) itemMap.getOrDefault("name", "Unknown Item"));
                item.setPrice(((Number) itemMap.getOrDefault("price", 0.0)).doubleValue());
                item.setQuantity(((Number) itemMap.getOrDefault("quantity", 1)).intValue());
                return item;
            }).toList();
            newOrder.setItems(orderItems);
        }

        OrderEntity savedOrder = orderRepo.save(newOrder);

        // ===== Response =====
        result.put("success", true);
        result.put("message", "Payment successful using wallet");
        result.put("walletBalance", newBalance);
        result.put("orderId", savedOrder.getOrderId());
        result.put("amountPaid", amountToPay);

        return result;
    }


    // 🟢 Update Wallet Balance
    public Map<String, Object> updateWalletBalance(Long userId, Double amount) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        user.setWalletBalance(amount);
        userRepository.save(user);

        result.put("success", true);
        result.put("message", "Wallet balance updated");
        result.put("walletBalance", amount);
        return result;
    }

    // 🟢 Update Address
    public Map<String, Object> updateAddress(Long userId, Address newAddress) {
        Map<String, Object> result = new HashMap<>();
        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            result.put("success", false);
            result.put("message", "User not found");
            return result;
        }

        newAddress.setUser(user);
        Address saved = addressRepo.save(newAddress);
        result.put("success", true);
        result.put("message", "Address updated successfully");
        result.put("address", saved);
        return result;
    }

    // 🟢 Delete Address
    public Map<String, Object> deleteAddress(Long userId, Long addressId) {
        Map<String, Object> result = new HashMap<>();
        Address address = addressRepo.findById(addressId).orElse(null);

        if (address == null) {
            result.put("success", false);
            result.put("message", "Address not found");
            return result;
        }

        addressRepo.delete(address);
        result.put("success", true);
        result.put("message", "Address deleted successfully");
        return result;
    }

    // 🟢 Delete User
    @Transactional
    public ResponseEntity<?> deleteUser(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        userRepository.deleteById(userId);
        return ResponseEntity.ok("User deleted successfully");
    }
}

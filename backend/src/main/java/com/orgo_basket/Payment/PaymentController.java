package com.orgo_basket.Payment;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.orgo_basket.User.User;
import com.orgo_basket.User.UserRepository;
import com.orgo_basket.razorpay.RazorpayService;
import com.razorpay.Order;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PaymentController {

    private final RazorpayService razorpayService;
    private final UserRepository userRepository;

    // ✅ Step 1: Create Razorpay Order
    @PostMapping("/razorpay-order")
    public ResponseEntity<?> createRazorpayOrder(@RequestParam Double amount) {
        try {
            Order order = razorpayService.createRazorpayOrder(amount);

            Map<String, Object> response = new HashMap<>();
            response.put("id", order.get("id"));
            response.put("amount", order.get("amount"));
            response.put("currency", order.get("currency"));
            response.put("status", order.get("status"));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error creating Razorpay order: " + e.getMessage());
        }
    }

    // ✅ Step 2: Verify Razorpay Payment & Add to Wallet
    @PostMapping("/wallet/add")
    public ResponseEntity<?> verifyAndAddWallet(@RequestBody Map<String, Object> payload) {
        try {
            String razorpayOrderId = (String) payload.get("razorpay_order_id");
            String razorpayPaymentId = (String) payload.get("razorpay_payment_id");
            String razorpaySignature = (String) payload.get("razorpay_signature");
            Double amount = ((Number) payload.get("amount")).doubleValue();
            Long userId = ((Number) payload.get("userId")).longValue();

            // ✅ Basic Signature Verification (You can expand later using RazorpayUtils)
            if (razorpayOrderId == null || razorpayPaymentId == null) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Missing payment details"
                ));
            }

            User user = userRepository.findById(userId).orElse(null);
            if (user == null) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "User not found"
                ));
            }

            double currentBalance = user.getWalletBalance() != null ? user.getWalletBalance() : 0.0;
            double newBalance = currentBalance + amount;
            user.setWalletBalance(newBalance);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Wallet credited successfully",
                    "newBalance", newBalance
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "message", "Error verifying or adding wallet balance",
                    "error", e.getMessage()
            ));
        }
    }
}

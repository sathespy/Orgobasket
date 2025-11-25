package com.orgo_basket.razorpay;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;

import jakarta.annotation.PostConstruct;

@Service
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String key;

    @Value("${razorpay.key.secret}")
    private String secret;

    @PostConstruct
    public void init() {
        System.out.println("🚀 RZP KEY LOADED = " + key);
        System.out.println("🔐 RZP SECRET LOADED = " + secret);
    }
    public Order createRazorpayOrder(Double amount) throws Exception {
        // Initialize Razorpay Client with your credentials
        RazorpayClient client = new RazorpayClient(key, secret);

        // Create order details
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", (int) (amount * 100)); // amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("payment_capture", 1); // auto capture enabled

        // Create order on Razorpay
        return client.orders.create(orderRequest);
    }
}

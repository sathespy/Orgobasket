package com.orgo_basket.order.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.service.OrderService;
import com.orgo_basket.razorpay.RazorpayService;
import com.razorpay.Order; // ✅ Correct import

@RestController
@RequestMapping("/api/orders")
@CrossOrigin
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private RazorpayService razorpayService;

    /**
     * ✅ Create New Order (Save to DB)
     */
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody OrderRequestDTO dto) {
        Map<String, Object> response = orderService.createOrder(dto);
        return ResponseEntity.ok(response);
    }

    /**
     * ✅ Create Razorpay Order (returns payment order from Razorpay)
     */
    @PostMapping("/razorpay-order")
    public String createRazorpayOrder(@RequestParam Double amount) throws Exception {
        Order order = razorpayService.createRazorpayOrder(amount);
        return order.toString();
    }

    /**
     * ✅ Get All Orders (Admin)
     */
    @GetMapping
    public List<OrderEntity> getAllOrders() {
        return orderService.getAllOrders();
    }

    /**
     * ✅ Get All Orders by User ID (User Order History)
     */
    @GetMapping("/user/{userId}")
    public List<OrderEntity> getOrdersByUserId(@PathVariable Long userId) {
        return orderService.getOrdersByUserId(userId);
    }

    /**
     * ✅ Get Single Order by Order ID
     */
    @GetMapping("/{id}")
    public OrderEntity getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    /**
     * ✅ Update Payment Status (PAID / PENDING / FAILED)
     */
    @PutMapping("/{id}/status")
    public OrderEntity updatePaymentStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updatePaymentStatus(id, status);
    }
}

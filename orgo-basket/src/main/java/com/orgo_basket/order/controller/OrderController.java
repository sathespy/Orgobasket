package com.orgo_basket.order.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

//import com.orgo_basket.order.dto.OrderRequestDTO;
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
     * Save Order in Database (Order + Items)
     */
//    @PostMapping("/create")
//    public OrderEntity createOrder(@RequestBody OrderRequestDTO dto) {
//        return orderService.createOrder(dto);
//    }

    /**
     * Create Razorpay Order (returns payment order from Razorpay)
     */
    @PostMapping("/razorpay-order")
    public String createRazorpayOrder(@RequestParam Double amount) throws Exception {
        Order order = razorpayService.createRazorpayOrder(amount);
        return order.toString();
    }

    /**
     * Get All Orders (for Admin or Order History)
     */
    @GetMapping
    public List<OrderEntity> getAllOrders() {
        return orderService.getAllOrders();
    }

    /**
     * Get Order by ID
     */
    @GetMapping("/{id}")
    public OrderEntity getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    /**
     * Update Payment Status (PAID / PENDING / FAILED)
     */
    @PutMapping("/{id}/status")
    public OrderEntity updatePaymentStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updatePaymentStatus(id, status);
    }
}


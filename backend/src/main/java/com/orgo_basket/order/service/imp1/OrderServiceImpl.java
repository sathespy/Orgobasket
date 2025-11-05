package com.orgo_basket.order.service.imp1;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.orgo_basket.User.User;
import com.orgo_basket.User.UserRepository;
import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.entity.OrderEntity.OrderItem;
import com.orgo_basket.order.entity.OrderStatus;
import com.orgo_basket.order.repository.OrderRepository;
import com.orgo_basket.order.service.OrderService;

@Service
public class OrderServiceImpl implements OrderService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private UserRepository userRepository;
	@Override
	public List<OrderEntity> getOrdersByUserId(Long userId) {
	    return orderRepository.findByUserId(userId);
	}


	public OrderEntity createOrder(OrderRequestDTO dto) {

		OrderEntity order = new OrderEntity();
		order.setCustomerName(dto.getName());
		order.setCustomerEmail(dto.getEmail());
		order.setCustomerPhone(dto.getPhone());
		order.setAddress(dto.getAddress());
		order.setCity(dto.getCity());
		order.setZipCode(dto.getZipCode());

		// location
		if (dto.getLocation() != null) {
			order.setLocationLabel(dto.getLocation().getLabel());
			if (dto.getLocation().getCoords() != null) {
				order.setLatitude(dto.getLocation().getCoords().getLat());
				order.setLongitude(dto.getLocation().getCoords().getLng());
			}
		}

		// items
		List<OrderItem> itemList = dto.getItems().stream().map(item -> new OrderItem(item.getId(), item.getName(),
				item.getCategory(), item.getPrice(), item.getOriginalPrice(), item.getStockQuantity())).toList();
		order.setItems(itemList);

		// order summary
		order.setTotalAmount(dto.getTotal());
		order.setOrderDate(LocalDate.now());

		// payment info
		order.setPaymentId(dto.getPaymentId());
		order.setOrderIdRazorpay(dto.getOrderIdRazorpay());
		order.setPaymentStatus(dto.getPaymentStatus());
		order.setPaymentMethod(dto.getPaymentMethod());
		order.setAmountPaid(dto.getAmountPaid());
		
		if (dto.getOrderStatus() != null) {
		    order.setOrderStatus(OrderStatus.valueOf(dto.getOrderStatus()));
		}
		// ✅ set user
		User user = userRepository.findById(dto.getUserId())
				.orElseThrow(() -> new RuntimeException("User not found with id: " + dto.getUserId()));
		order.setUser(user);

		// ✅ set unique order ID
		order.setOrderId(generateUniqueOrderId());

		return orderRepository.save(order);
	}

	@Override
	public List<OrderEntity> getAllOrders() {
		return orderRepository.findAll();
	}

	@Override
	public OrderEntity getOrderById(Long id) {
		return orderRepository.findById(id).orElse(null);
	}

//	@Override
//	public OrderEntity updatePaymentStatus(Long id, String status) {
//		OrderEntity order = orderRepository.findById(id).orElseThrow();
//		order.setPaymentStatus(status);
//		return orderRepository.save(order);
//	}
	
	@Override
	public OrderEntity updatePaymentStatus(Long id, String status) {
	    OrderEntity order = orderRepository.findById(id)
	        .orElseThrow(() -> new RuntimeException("Order not found with ID: " + id));

	    // ✅ Update orderStatus instead of paymentStatus
	    order.setOrderStatus(Enum.valueOf(com.orgo_basket.order.entity.OrderStatus.class, status.toUpperCase()));

	    // (optional) if you want to sync paymentStatus too
	    if (status.equalsIgnoreCase("PAID") || status.equalsIgnoreCase("FAILED") || status.equalsIgnoreCase("PENDING")) {
	        order.setPaymentStatus(status);
	    }

	    return orderRepository.save(order);
	}


	private String generateUniqueOrderId() {
	    String prefix = "OB-";
	    String randomPart = generateRandomAlphaNumeric(5); // total length = 3 (OB-) + 5 = 8
	    return prefix + randomPart;
	}

	private String generateRandomAlphaNumeric(int length) {
	    String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	    Random random = new Random();
	    StringBuilder sb = new StringBuilder();
	    for (int i = 0; i < length; i++) {
	        sb.append(chars.charAt(random.nextInt(chars.length())));
	    }
	    return sb.toString();
	}

}

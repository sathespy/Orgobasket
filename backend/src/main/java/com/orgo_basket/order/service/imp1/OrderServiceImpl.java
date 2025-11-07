package com.orgo_basket.order.service.imp1;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.VariantRepository;
import com.orgo_basket.User.User;
import com.orgo_basket.User.UserRepository;
import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.entity.OrderStatus;
import com.orgo_basket.order.repository.OrderRepository;
import com.orgo_basket.order.service.OrderService;

@Service
public class OrderServiceImpl implements OrderService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private VariantRepository variantRepository;

	@Override
	public List<OrderEntity> getOrdersByUserId(Long userId) {
		return orderRepository.findByUserId(userId);
	}

	@Transactional
	@Override
	public Map<String, Object> createOrder(OrderRequestDTO dto) {

		// 🔹 Create new order entity
		OrderEntity order = new OrderEntity();
		order.setCustomerName(dto.getName());
		order.setCustomerEmail(dto.getEmail());
		order.setCustomerPhone(dto.getPhone());
		order.setAddress(dto.getAddress());
		order.setCity(dto.getCity());
		order.setZipCode(dto.getZipCode());

		// 🔹 Location
		if (dto.getLocation() != null) {
			order.setLocationLabel(dto.getLocation().getLabel());
			if (dto.getLocation().getCoords() != null) {
				order.setLatitude(dto.getLocation().getCoords().getLat());
				order.setLongitude(dto.getLocation().getCoords().getLng());
			}
		}

		// 🔹 Fetch user
		User user = userRepository.findById(dto.getUserId())
				.orElseThrow(() -> new RuntimeException("User not found with id: " + dto.getUserId()));

		// 🔹 Process order items and reduce variant stock
		List<OrderEntity.OrderItem> itemList = dto.getItems().stream().map(item -> {
			Variant variant = variantRepository.findById(item.getVariantId())
					.orElseThrow(() -> new RuntimeException("Variant not found with id: " + item.getVariantId()));

			int newStock = variant.getStockQty() - item.getQuantity();
			if (newStock < 0)
				throw new RuntimeException("Insufficient stock for variant: " + variant.getVariantName());

			variant.setStockQty(newStock);
			variantRepository.save(variant);

			return new OrderEntity.OrderItem(item.getId(), item.getName(), item.getVariantId(), item.getPrice(),
					item.getQuantity());
		}).toList();

		order.setItems(itemList);
		order.setTotalAmount(dto.getTotal());
		order.setOrderDate(LocalDate.now());

		// 🔹 Payment info
		order.setPaymentId(dto.getPaymentId());
		order.setOrderIdRazorpay(dto.getOrderIdRazorpay());
		order.setPaymentStatus(dto.getPaymentStatus());
		order.setPaymentMethod(dto.getPaymentMethod());
		order.setAmountPaid(dto.getAmountPaid());

		if (dto.getOrderStatus() != null) {
			order.setOrderStatus(OrderStatus.valueOf(dto.getOrderStatus()));
		}

		// 🔹 Unique order ID
		order.setOrderId(generateUniqueOrderId());
		order.setUser(user);

		// 🔹 Save order first
		OrderEntity savedOrder = orderRepository.save(order);

		// 🔹 Reward points (OrgoCoin) logic
		double rewardPoints = 0.0;
		String paymentStatus = dto.getPaymentStatus();

		if (paymentStatus != null
				&& (paymentStatus.equalsIgnoreCase("SUCCESS") || paymentStatus.equalsIgnoreCase("PAID")
						|| paymentStatus.equalsIgnoreCase("COMPLETED") || paymentStatus.equalsIgnoreCase("CAPTURED"))) {

			rewardPoints = dto.getAmountPaid() / 100.0; // ₹100 = 1 OrgoCoin
			double currentWallet = user.getWalletBalance() != null ? user.getWalletBalance() : 0.0;
			user.setWalletBalance(currentWallet + rewardPoints);
			userRepository.save(user);

			System.out.println("✅ Wallet updated. OrgoCoin added: " + rewardPoints);
		} else {
			System.out.println("⚠️ Payment not successful. Wallet not updated. Status: " + paymentStatus);
		}

		// 🔹 Prepare response for frontend
		Map<String, Object> response = new HashMap<>();
		response.put("orderId", savedOrder.getOrderId());
		response.put("orgoCoin", rewardPoints);
		response.put("message", "Order placed successfully!");

		return response;
	}

	@Override
	public List<OrderEntity> getAllOrders() {
		return orderRepository.findAll();
	}

	@Override
	public OrderEntity getOrderById(Long id) {
		return orderRepository.findById(id).orElse(null);
	}

	@Override
	public OrderEntity updatePaymentStatus(Long id, String status) {
		OrderEntity order = orderRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Order not found with ID: " + id));

		// ✅ Update orderStatus instead of paymentStatus
		order.setOrderStatus(Enum.valueOf(com.orgo_basket.order.entity.OrderStatus.class, status.toUpperCase()));

		// (optional) if you want to sync paymentStatus too
		if (status.equalsIgnoreCase("PAID") || status.equalsIgnoreCase("FAILED")
				|| status.equalsIgnoreCase("PENDING")) {
			order.setPaymentStatus(status);
		}

		return orderRepository.save(order);
	}

	private String generateUniqueOrderId() {
		String prefix = "OB";
		String randomPart = generateRandomNumeric(5); // 5-digit random number
		return prefix + randomPart; // e.g. OB15428
	}

	private String generateRandomNumeric(int length) {
		Random random = new Random();
		StringBuilder sb = new StringBuilder(length);
		for (int i = 0; i < length; i++) {
			sb.append(random.nextInt(10)); // digits 0–9
		}
		return sb.toString();
	}

}

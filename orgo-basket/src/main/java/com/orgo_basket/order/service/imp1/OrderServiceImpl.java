package com.orgo_basket.order.service.imp1;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.orgo_basket.Auth.User;
import com.orgo_basket.Auth.UserRepository;
import com.orgo_basket.order.dto.OrderRequestDTO;
import com.orgo_basket.order.entity.OrderEntity;
import com.orgo_basket.order.entity.OrderEntity.OrderItem;
import com.orgo_basket.order.repository.OrderRepository;
import com.orgo_basket.order.service.OrderService;

@Service
public class OrderServiceImpl implements OrderService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private UserRepository userRepository;

	@Override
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
		order.setOrderDate(dto.getDate());

		// payment info
		order.setPaymentId(dto.getPaymentId());
		order.setOrderIdRazorpay(dto.getOrderIdRazorpay());
		order.setPaymentStatus(dto.getPaymentStatus());
		order.setPaymentMethod(dto.getPaymentMethod());
		order.setAmountPaid(dto.getAmountPaid());

		// ✅ set user
		User user = userRepository.findById(dto.getUserId())
				.orElseThrow(() -> new RuntimeException("User not found with id: " + dto.getUserId()));
		order.setUser(user);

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

	@Override
	public OrderEntity updatePaymentStatus(Long id, String status) {
		OrderEntity order = orderRepository.findById(id).orElseThrow();
		order.setPaymentStatus(status);
		return orderRepository.save(order);
	}
}

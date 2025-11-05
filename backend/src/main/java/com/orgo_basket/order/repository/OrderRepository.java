package com.orgo_basket.order.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.orgo_basket.order.entity.OrderEntity;

import jakarta.transaction.Transactional;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {

	@Transactional
    @Modifying
    @Query("DELETE FROM OrderEntity o WHERE o.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
	
	List<OrderEntity> findByUserId(Long userId);
}


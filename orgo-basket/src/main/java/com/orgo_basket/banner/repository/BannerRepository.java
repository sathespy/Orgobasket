package com.orgo_basket.banner.repository;

import com.orgo_basket.banner.entity.Banner;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BannerRepository extends JpaRepository<Banner, Long> {
	Optional<Banner> findByOrder(int order);
	List<Banner> findAllByOrderByOrderAsc();
}

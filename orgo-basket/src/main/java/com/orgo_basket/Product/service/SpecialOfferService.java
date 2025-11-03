package com.orgo_basket.Product.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.SpecialOffer;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.SpecialOfferRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SpecialOfferService {

  private final SpecialOfferRepository offerRepo;
  private final ProductRepository productRepo;

  public SpecialOffer createOffer(Long productId, Double offerPrice, Double minCartValue) {
      Product product = productRepo.findById(productId)
              .orElseThrow(() -> new RuntimeException("Product not found"));

      SpecialOffer offer = SpecialOffer.builder()
              .product(product)
//              .actualPrice(product.getPrice())
              .offerPrice(offerPrice)
              .minCartValue(minCartValue)
              .active(true)
              .build();

      return offerRepo.save(offer);
  }

  public List<SpecialOffer> getAllOffers() {
      return offerRepo.findAll();
  }
  
  public SpecialOffer toggleOfferStatus(Long offerId, Boolean active) {
      SpecialOffer offer = offerRepo.findById(offerId)
              .orElseThrow(() -> new RuntimeException("Offer not found"));

      offer.setActive(active);
      return offerRepo.save(offer);
  }

  public List<SpecialOffer> getActiveOffers() {
      return offerRepo.findByActiveTrue();
  }


  public void deleteOffer(Long id) {
      offerRepo.deleteById(id);
  }
}


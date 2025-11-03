package com.orgo_basket.Product.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.Product.entity.SpecialOffer;
import com.orgo_basket.Product.service.SpecialOfferService;

import lombok.RequiredArgsConstructor;
@CrossOrigin(origins = "http:localhost:3000")
@RestController
@RequestMapping("/api/special-offers")
@RequiredArgsConstructor
public class SpecialOfferController {

  private final SpecialOfferService offerService;

  @PostMapping("/create")
  public SpecialOffer createOffer(
          @RequestParam Long productId,
          @RequestParam Double offerPrice,
          @RequestParam Double minCartValue
  ) {
      return offerService.createOffer(productId, offerPrice, minCartValue);
  }

  @GetMapping
  public List<SpecialOffer> getAllOffers() {
      return offerService.getAllOffers();
  }
 
  @PutMapping("/{id}/toggle")
  public SpecialOffer toggleOffer(
          @PathVariable Long id,
          @RequestParam Boolean active
  ) {
      return offerService.toggleOfferStatus(id, active);
  }

  @GetMapping("/active")
  public List<SpecialOffer> getActiveOffers() {	
      return offerService.getActiveOffers();
  }


  @DeleteMapping("/{id}")
  public void deleteOffer(@PathVariable Long id) {
      offerService.deleteOffer(id);
  }
}

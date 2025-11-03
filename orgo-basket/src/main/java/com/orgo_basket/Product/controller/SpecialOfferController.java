package com.orgo_basket.Product.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.orgo_basket.Product.dto.SpecialOfferDTO;
import com.orgo_basket.Product.entity.SpecialOffer;
import com.orgo_basket.Product.service.SpecialOfferService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/special-offers")
@RequiredArgsConstructor
public class SpecialOfferController {

    private final SpecialOfferService offerService;

    @PostMapping("/create")
    public SpecialOffer createOffer(
            @RequestParam Long productId,
            @RequestParam Long variantId,
            @RequestParam Double offerPrice,
            @RequestParam Double minCartValue
    ) {
        return offerService.createOffer(productId, variantId, offerPrice, minCartValue);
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
    
    @GetMapping("/light")
    public List<SpecialOfferDTO> getAllOffersLight() {
        return offerService.getAllOffersLightweight();
    }
    @GetMapping("/active/light")
    public List<SpecialOfferDTO> getActiveOffersLightweight() {
        return offerService.getAllOffersLightweight()
                .stream()
                .filter(SpecialOfferDTO::getActive)
                .toList();
    }

}

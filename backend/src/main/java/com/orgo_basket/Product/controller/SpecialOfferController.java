package com.orgo_basket.Product.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.orgo_basket.Product.dto.SpecialOfferDTO;
import com.orgo_basket.Product.entity.SpecialOffer;
import com.orgo_basket.Product.service.SpecialOfferService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/special-offers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SpecialOfferController {

    private final SpecialOfferService offerService;

    // 🔹 Get all offers
    @GetMapping
    public List<SpecialOfferDTO> getAllOffers() {
        log.info("📡 Fetching all special offers...");
        List<SpecialOfferDTO> offers = offerService.getAllOffers();
        log.info("✅ Total offers fetched: {}", offers.size());
        return offers;
    }

    // 🔹 Get only active offers (light version)
    @GetMapping("/active/light")
    public List<SpecialOfferDTO> getActiveOffersLightweight() {
        log.info("📡 Fetching active offers (lightweight)...");
        List<SpecialOfferDTO> offers = offerService.getActiveOffersLightweight();
        log.info("✅ Active offers count: {}", offers.size());

        offers.forEach(o ->
            log.info("🔹 Offer: id={}, productId={}, variantId={}, name={} ({}) | image={}",
                    o.getId(),
                    o.getProductId(),
                    o.getVariantId(),
                    o.getProductName(),
                    o.getVariantName(),
                    o.getImageUrl())
        );

        return offers;
    }

    // 🔹 Get all active offers (full version)
    @GetMapping("/active")
    public List<SpecialOffer> getActiveOffers() {
        log.info("📡 Fetching full active special offers...");
        List<SpecialOffer> offers = offerService.getActiveOffers();
        log.info("✅ Active offers (full) count: {}", offers.size());
        return offers;
    }

    // 🔹 Get offer by ID
    @GetMapping("/{id}")
    public SpecialOfferDTO getOfferById(@PathVariable Long id) {
        log.info("📦 Fetching offer by ID: {}", id);
        return offerService.getOfferById(id);
    }

    // 🔹 Create offer
    @PostMapping("/create")
    public SpecialOffer createOffer(
            @RequestParam Long productId,
            @RequestParam Long variantId,
            @RequestParam Double offerPrice,
            @RequestParam Double minCartValue
    ) {
        return offerService.createOffer(productId, variantId, offerPrice, minCartValue);
    }
    
    @PutMapping("/{id}/toggle")
    public SpecialOffer toggleOffer(
            @PathVariable Long id,
            @RequestParam Boolean active
    ) {
        return offerService.toggleOfferStatus(id, active);
    }

    
    // 🔹 Update offer
    @PutMapping("/{id}")
    public SpecialOffer updateOffer(@PathVariable Long id, @RequestBody SpecialOfferDTO offerDTO) {
        log.info("✏️ Updating offer ID: {}", id);
        return offerService.updateOffer(id, offerDTO);
    }

    // 🔹 Delete offer
    @DeleteMapping("/{id}")
    public void deleteOffer(@PathVariable Long id) {
        log.warn("🗑️ Deleting offer ID: {}", id);
        offerService.deleteOffer(id);
    }
}

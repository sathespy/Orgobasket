package com.orgo_basket.Product.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.orgo_basket.Product.dto.SpecialOfferDTO;
import com.orgo_basket.Product.entity.Product;
import com.orgo_basket.Product.entity.SpecialOffer;
import com.orgo_basket.Product.entity.Variant;
import com.orgo_basket.Product.repository.ProductRepository;
import com.orgo_basket.Product.repository.SpecialOfferRepository;
import com.orgo_basket.Product.repository.VariantRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SpecialOfferService {

    private final SpecialOfferRepository offerRepo;
    private final ProductRepository productRepo;
    private final VariantRepository variantRepo;

    // ✅ Create a new special offer
    public SpecialOffer createOffer(Long productId, Long variantId, Double offerPrice, Double minCartValue) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Variant variant = variantRepo.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));

        SpecialOffer offer = SpecialOffer.builder()
                .product(product)
                .variant(variant)
                .actualPrice(variant.getPrice())
                .offerPrice(offerPrice)
                .minCartValue(minCartValue)
                .active(true)
                .build();

        return offerRepo.save(offer);
    }

    // ✅ Get all offers (full objects)
    public List<SpecialOffer> getAllOffers() {
        return offerRepo.findAll();
    }

    // ✅ Toggle offer active/inactive
    public SpecialOffer toggleOfferStatus(Long offerId, Boolean active) {
        SpecialOffer offer = offerRepo.findById(offerId)
                .orElseThrow(() -> new RuntimeException("Offer not found"));
        offer.setActive(active);
        return offerRepo.save(offer);
    }

    // ✅ Get only active offers (full objects)
    public List<SpecialOffer> getActiveOffers() {
        return offerRepo.findByActiveTrue();
    }

    // ✅ Delete offer
    public void deleteOffer(Long id) {
        offerRepo.deleteById(id);
    }

    // ✅ Lightweight all offers (DTO)
    public List<SpecialOfferDTO> getAllOffersLightweight() {
        return offerRepo.findAll().stream().map(offer -> mapToDTO(offer)).toList();
    }

    // ✅ NEW: Lightweight ACTIVE offers only (DTO)
    public List<SpecialOfferDTO> getActiveOffersLightweight() {
        return offerRepo.findByActiveTrue().stream()
                .map(offer -> mapToDTO(offer))
                .toList();
    }

    // 🧩 Helper to map SpecialOffer → SpecialOfferDTO
    private SpecialOfferDTO mapToDTO(SpecialOffer offer) {
        String imageUrl = null;

        // 🟢 Prefer first image from Variant if available
        if (offer.getVariant() != null && offer.getVariant().getImages() != null
                && !offer.getVariant().getImages().isEmpty()) {
            imageUrl = offer.getVariant().getImages().get(0);
        }

        return new SpecialOfferDTO(
                offer.getId(),
                offer.getProduct() != null ? offer.getProduct().getName() : "Unknown Product",
                offer.getVariant() != null ? offer.getVariant().getVariantName() : "N/A",
                offer.getActualPrice() != null ? offer.getActualPrice().doubleValue() : null,
                offer.getOfferPrice(),
                offer.getMinCartValue(),
                offer.getActive(),
                imageUrl
        );
    }
}

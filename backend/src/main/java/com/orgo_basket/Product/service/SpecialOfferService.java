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

    // ✅ Get all offers (DTO)
    public List<SpecialOfferDTO> getAllOffers() {
        return offerRepo.findAll().stream()
                .map(this::mapToDTO)
                .toList();
    }

    // ✅ Get only active offers (DTO lightweight)
    public List<SpecialOfferDTO> getActiveOffersLightweight() {
        return offerRepo.findByActiveTrue().stream()
                .map(this::mapToDTO)
                .toList();
    }

    // ✅ Get all active offers (full entity)
    public List<SpecialOffer> getActiveOffers() {
        return offerRepo.findByActiveTrue();
    }

    // ✅ Get offer by ID
    public SpecialOfferDTO getOfferById(Long id) {
        SpecialOffer offer = offerRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));
        return mapToDTO(offer);
    }

    // 🔹 Create offer from DTO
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
    
    public SpecialOffer toggleOfferStatus(Long offerId, Boolean active) {
        SpecialOffer offer = offerRepo.findById(offerId)
                .orElseThrow(() -> new RuntimeException("Offer not found"));
        offer.setActive(active);
        return offerRepo.save(offer);
    }
    // 🔹 Update offer from DTO
    public SpecialOffer updateOffer(Long id, SpecialOfferDTO offerDTO) {
        SpecialOffer offer = offerRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        if (offerDTO.getProductId() != null) {
            Product product = productRepo.findById(offerDTO.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            offer.setProduct(product);
        }

        if (offerDTO.getVariantId() != null) {
            Variant variant = variantRepo.findById(offerDTO.getVariantId())
                    .orElseThrow(() -> new RuntimeException("Variant not found"));
            offer.setVariant(variant);
            offer.setActualPrice(variant.getPrice()); // keep actual price in sync with variant
        }

        if (offerDTO.getOfferPrice() != null) offer.setOfferPrice(offerDTO.getOfferPrice());
        if (offerDTO.getMinCartValue() != null) offer.setMinCartValue(offerDTO.getMinCartValue());
        if (offerDTO.getActive() != null) offer.setActive(offerDTO.getActive());

        return offerRepo.save(offer);
    }

    // 🔹 Delete offer
    public void deleteOffer(Long id) {
        offerRepo.deleteById(id);
    }

    // ✅ Helper method to map entity → DTO
    private SpecialOfferDTO mapToDTO(SpecialOffer offer) {
        Product product = offer.getProduct();
        Variant variant = offer.getVariant();

        String imageUrl = (variant != null && variant.getImages() != null && !variant.getImages().isEmpty())
                ? variant.getImages().get(0)
                : null;

        return new SpecialOfferDTO(
                offer.getId(),
                product != null ? product.getId() : null,
                variant != null ? variant.getId() : null,
                product != null ? product.getName() : null,
                variant != null ? variant.getVariantName() : null,
                offer.getActualPrice() != null ? offer.getActualPrice().doubleValue() : null,
                offer.getOfferPrice(),
                offer.getMinCartValue(),
                offer.getActive(),
                imageUrl
        );
    }
}

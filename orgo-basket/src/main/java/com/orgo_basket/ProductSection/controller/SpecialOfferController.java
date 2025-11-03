// package com.orgo_basket.ProductSection.controller;

// import com.orgo_basket.ProductSection.entity.SpecialOffer;
// import com.orgo_basket.ProductSection.service.SpecialOfferService;
// import lombok.RequiredArgsConstructor;
// import org.springframework.web.bind.annotation.*;

// import java.util.List;
// @CrossOrigin(origins = "http://localhost:3000")
// @RestController
// @RequestMapping("/api/special-offers")
// @RequiredArgsConstructor
// public class SpecialOfferController {

//     private final SpecialOfferService offerService;

//     @PostMapping("/create")
//     public SpecialOffer createOffer(
//             @RequestParam Long productId,
//             @RequestParam Double offerPrice,
//             @RequestParam Double minCartValue
//     ) {
//         return offerService.createOffer(productId, offerPrice, minCartValue);
//     }

//     @GetMapping
//     public List<SpecialOffer> getAllOffers() {
//         return offerService.getAllOffers();
//     }
    
//     @PutMapping("/{id}/toggle")
//     public SpecialOffer toggleOffer(
//             @PathVariable Long id,
//             @RequestParam Boolean active
//     ) {
//         return offerService.toggleOfferStatus(id, active);
//     }

//     @GetMapping("/active")
//     public List<SpecialOffer> getActiveOffers() {
//         return offerService.getActiveOffers();
//     }


//     @DeleteMapping("/{id}")
//     public void deleteOffer(@PathVariable Long id) {
//         offerService.deleteOffer(id);
//     }
// }

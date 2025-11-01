package com.orgo_basket.banner.controller;

import com.orgo_basket.banner.entity.Banner;
import com.orgo_basket.banner.service.BannerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/banners")
@CrossOrigin("*")
public class BannerController {

    private final BannerService service;

    public BannerController(BannerService service) {
        this.service = service;
    }

    @GetMapping
    public List<Banner> getAllBanners() {
        return service.getAllBanners();
    }

    @GetMapping("/{id}")
    public Banner getBannerById(@PathVariable Long id) {
        return service.getBannerById(id);
    }

    @PostMapping
    public Banner createBanner(
            @RequestParam("title") String title,
            @RequestParam(value = "subtitle", required = false) String subtitle,
            @RequestParam(value = "redirectTo", required = false) Long redirectTo,
            @RequestParam(value = "color", required = false) String color,
            @RequestParam(value = "order", required = false) Integer order,
            @RequestParam(value = "active", required = false, defaultValue = "true") boolean active,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        Banner banner = new Banner();
        banner.setTitle(title);
        banner.setSubtitle(subtitle);
        banner.setRedirectTo(redirectTo);
        //banner.setColor(color);
        banner.setOrder(order);
        //banner.setActive(active);

        return service.createBanner(banner, file);
    }

    @PutMapping("/{id}")
    public Banner updateBanner(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam(value = "subtitle", required = false) String subtitle,
            @RequestParam(value = "redirectTo", required = false) Long redirectTo,
            @RequestParam(value = "color", required = false) String color,
            @RequestParam(value = "order", required = false) Integer order,
            @RequestParam(value = "active", required = false, defaultValue = "true") boolean active,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        Banner banner = new Banner();
        banner.setTitle(title);
        banner.setSubtitle(subtitle);
        banner.setRedirectTo(redirectTo);
       // banner.setColor(color);
        banner.setOrder(order);
        //banner.setActive(active);

        return service.updateBanner(id, banner, file);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBanner(@PathVariable Long id) {
        service.deleteBanner(id);
        return ResponseEntity.ok("Banner deleted successfully");
    }
    
    @PutMapping("/reorder")
    public ResponseEntity<String> reorderBanner(@RequestBody Map<String, List<Map<String, Object>>> request) {
        try {
            List<Map<String, Object>> orders = request.get("orders");

            if (orders == null || orders.isEmpty()) {
                return ResponseEntity.badRequest().body("Missing or empty 'orders' in request");
            }

            service.reorderBanners(orders);

            return ResponseEntity.ok("Banner reordered successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error reordering banners: " + e.getMessage());
        }
    }

}

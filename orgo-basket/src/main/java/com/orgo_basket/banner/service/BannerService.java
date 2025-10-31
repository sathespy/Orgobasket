package com.orgo_basket.banner.service;

import com.orgo_basket.banner.entity.Banner;
import com.orgo_basket.banner.repository.BannerRepository;
import com.orgo_basket.service.FileStorageService;

import jakarta.transaction.Transactional;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class BannerService {

    private final BannerRepository repository;
    private final FileStorageService fileStorageService;

    public BannerService(BannerRepository repository, FileStorageService fileStorageService) {
        this.repository = repository;
        this.fileStorageService = fileStorageService;
    }

    // ✅ Get all banners
    public List<Banner> getAllBanners() {
        return repository.findAll();
    }

    // ✅ Get banner by ID
    public Banner getBannerById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found with ID: " + id));
    }

    // ✅ Create banner with optional image
    public Banner createBanner(Banner banner, MultipartFile file) {
        if (file != null && !file.isEmpty()) {
            try {
                String fileName = fileStorageService.saveFile(file);
                String fileUrl = "/uploads/" + fileName;
                banner.setImage(fileUrl);
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload file: " + e.getMessage());
            }
        }
        return repository.save(banner);
    }

    // ✅ Update banner with optional image
    public Banner updateBanner(Long id, Banner updatedBanner, MultipartFile file) {
        Banner existing = getBannerById(id);

        existing.setTitle(updatedBanner.getTitle());
        existing.setSubtitle(updatedBanner.getSubtitle());
        existing.setRedirectTo(updatedBanner.getRedirectTo());
//        existing.setColor(updatedBanner.getColor());
//        existing.setActive(updatedBanner.isActive());
        existing.setOrder(updatedBanner.getOrder());

        if (file != null && !file.isEmpty()) {
            try {
                if (existing.getImage() != null) {
                    fileStorageService.deleteFile(existing.getImage().replace("/uploads/", ""));
                }
                String fileName = fileStorageService.saveFile(file);
                existing.setImage("/uploads/" + fileName);
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload file: " + e.getMessage());
            }
        } else if (updatedBanner.getImage() != null) {
            existing.setImage(updatedBanner.getImage());
        }

        return repository.save(existing);
    }

    // ✅ Delete banner
    public void deleteBanner(Long id) {
        Banner existing = getBannerById(id);
        if (existing.getImage() != null) {
            try {
                fileStorageService.deleteFile(existing.getImage().replace("/uploads/", ""));
            } catch (Exception e) {
                System.err.println("Failed to delete banner image: " + e.getMessage());
            }
        }
        repository.deleteById(id);
    }
    
    @Transactional
    public void reorderBanners(List<Map<String, Object>> orders) {
        for (Map<String, Object> item : orders) {
            Long bannerId = Long.valueOf(item.get("id").toString());
            int newOrder = Integer.parseInt(item.get("order").toString());

            Banner banner = repository.findById(bannerId)
                    .orElseThrow(() -> new RuntimeException("Banner not found with ID: " + bannerId));

            banner.setOrder(newOrder);
            repository.save(banner);
        }

        // ✅ After saving, ensure sequential order (1,2,3,...)
        List<Banner> normalized = repository.findAllByOrderByOrderAsc();
        for (int i = 0; i < normalized.size(); i++) {
            normalized.get(i).setOrder(i + 1);
        }
        repository.saveAll(normalized);
    }


}

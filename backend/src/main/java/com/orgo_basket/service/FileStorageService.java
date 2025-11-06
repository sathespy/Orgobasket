package com.orgo_basket.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class FileStorageService {

    @Value("${file.upload-dir:src/main/resources/local/upload}")
    private String uploadDir;

    // Save file and return /uploads/filename for frontend
    public String saveFile(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
            String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            Path targetLocation = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            log.info("File stored successfully: {}", fileName);

            // Return path with /uploads/ prefix for frontend
            return  "/uploads/" + fileName;
        } catch (IOException ex) {
            log.error("Could not store file. Please try again!", ex);
            throw new RuntimeException("Could not store file. Please try again!", ex);
        }
    }

    // Delete file
    public void deleteFile(String fileName) {
        try {
            // Remove /uploads/ prefix if exists
            if (fileName.startsWith("/uploads/")) {
                fileName = fileName.replace("/uploads/", "");
            }
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
            log.info("File deleted successfully: {}", fileName);
        } catch (IOException ex) {
            log.error("Could not delete file: {}", fileName, ex);
        }
    }

    // Load file as Resource
    public Resource loadFileAsResource(String fileName) {
        try {
            // Remove /uploads/ prefix if exists
            if (fileName.startsWith("/uploads/")) {
                fileName = fileName.replace("/uploads/", "");
            }

            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new FileSystemResource(filePath.toFile());

            if (resource.exists()) {
                return resource;
            } else {
                throw new RuntimeException("File not found " + fileName);
            }
        } catch (Exception ex) {
            log.error("Could not load file: {}", fileName, ex);
            throw new RuntimeException("Could not load file: " + fileName, ex);
        }
    }
}

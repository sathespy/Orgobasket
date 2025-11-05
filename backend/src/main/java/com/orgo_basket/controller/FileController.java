package com.orgo_basket.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.service.FileStorageService;

@RestController
@CrossOrigin("*")
@RequestMapping("/file")
public class FileController {

    @Autowired
    private FileStorageService fileStorageService ;

//    add the method to send resource to the frontend
    // Add methods to handle file upload, download, delete, etc. using fileStorageService
    // Example:
    // @PostMapping("/upload")
    // public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
    //     String fileName = fileStorageService.saveFile(file);
    //     return ResponseEntity.ok("File uploaded successfully: " + fileName);
    // }

    @GetMapping("/download/{fileName}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        Resource resource = fileStorageService.loadFileAsResource(fileName);
        String contentType = "application/octet-stream"; // default to force download

        try {
            Path path = resource.getFile().toPath();
            String detectedType = Files.probeContentType(path);
            if (detectedType != null) {
                contentType = detectedType;
            }
        } catch (IOException ex) {
            System.err.println("Could not determine file type: " + ex.getMessage());
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"") // this forces download
                .body(resource);
    }



//     now i want download the file not show resource in the browser


    // @DeleteMapping("/delete/{fileName}")
    // public ResponseEntity<String> deleteFile(@PathVariable String fileName) {
    //     fileStorageService.deleteFile(fileName);
    //     return ResponseEntity.ok("File deleted successfully: " + fileName);
    // }

    // You can add more methods as needed for your application

//    
//   


}
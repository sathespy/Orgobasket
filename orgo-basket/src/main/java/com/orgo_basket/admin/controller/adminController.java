package com.orgo_basket.admin.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.orgo_basket.admin.entity.Admin;
import com.orgo_basket.admin.entity.AdminLoginRequest;
import com.orgo_basket.admin.entity.AdminLoginResponse;
import com.orgo_basket.admin.repository.AdminRepository;
import com.orgo_basket.admin.service.AdminService;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
@CrossOrigin("*")
@RequestMapping("/api/admin")
public class adminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private AdminRepository adminRepository;


    @PostMapping("/save")
    public Admin postMethodName(@RequestBody Admin admin) {
        Admin ad = adminService.saveAdmin(admin);
        return ad;
    }

    @GetMapping("/getall")
    public List<Admin> getAllAdmin() {
        return adminService.getAll();
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteAdmin(@PathVariable Long id) {
        adminRepository.deleteById(id);
    return ResponseEntity.ok("Admin deleted successfully");
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateAdmin(@PathVariable Long id, @RequestBody Admin updatedAdmin) {
        try {
            Admin admin = adminService.updateAdmin(id, updatedAdmin);
            return ResponseEntity.ok(admin);
        } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
        }
    }


    

    @PostMapping("/login")
    public AdminLoginResponse adminLogin(@RequestBody AdminLoginRequest request) {
        return adminService.adminLogin(request);
    }
}

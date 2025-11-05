package com.orgo_basket.admin.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import com.orgo_basket.admin.entity.Admin;
import com.orgo_basket.admin.entity.AdminLoginRequest;
import com.orgo_basket.admin.entity.AdminLoginResponse;
import com.orgo_basket.admin.repository.AdminRepository;

@Service
public class AdminService implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();


    public Admin saveAdmin(Admin adminlog) {
        Admin existingAdmin = adminRepository.findByAdminMail(adminlog.getAdminMail());
        
        if (existingAdmin != null) { 
            throw new RuntimeException("⚠️ Admin with this email already exists: " + adminlog.getAdminMail());
        }
        if (adminlog.getAdminPass() != null && !adminlog.getAdminPass().isEmpty()) {
            String encryptedPass = passwordEncoder.encode(adminlog.getAdminPass());
            adminlog.setAdminPassEnc(encryptedPass);
            adminlog.setSuperAdmin(false);
        }

        return adminRepository.save(adminlog);
    }

    public Admin updateAdmin(Long id, Admin updatedAdmin) {
    
        Admin existingAdmin = adminRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("❌ Admin not found with ID: " + id));

        Admin sameEmailAdmin = adminRepository.findByAdminMail(updatedAdmin.getAdminMail());
        if (sameEmailAdmin != null && !sameEmailAdmin.getId().equals(id)) {
            throw new RuntimeException("❌ Email already in use: " + updatedAdmin.getAdminMail());
        }

    
        existingAdmin.setAdminName(updatedAdmin.getAdminName());
        existingAdmin.setAdminMail(updatedAdmin.getAdminMail());
        existingAdmin.setSuperAdmin(false);

        if (updatedAdmin.getAdminPass() != null && !updatedAdmin.getAdminPass().isEmpty()) {
            String encryptedPass = passwordEncoder.encode(updatedAdmin.getAdminPass());
            existingAdmin.setAdminPassEnc(encryptedPass);
        }

        return adminRepository.save(existingAdmin);
    }



    public List<Admin> getAll(){
        return adminRepository.findAll();
    }
    
    public AdminLoginResponse adminLogin(AdminLoginRequest request) {
        Admin admin = adminRepository.findByAdminMail(request.getMail());

        if (admin == null) {
            return new AdminLoginResponse(false, "No admin found with email: " + request.getMail(), null);
        }

        if (passwordEncoder.matches(request.getPass(), admin.getAdminPassEnc())) {
            // Optional: you can send some admin info back (excluding password)
            Admin safeAdmin = new Admin();
            safeAdmin.setId(admin.getId());
            safeAdmin.setAdminName(admin.getAdminName());
            safeAdmin.setAdminMail(admin.getAdminMail());

            return new AdminLoginResponse(true, "Login successful", safeAdmin);
        } else {
            return new AdminLoginResponse(false, "Invalid password", null);
        }
    }

    @Override
    public void run(String... args) {
        String defaultAdminMail = "superadmin@orgobasket.com";
        String defaultAdminPass = "admin123";
        Admin existingAdmin = adminRepository.findByAdminMail(defaultAdminMail);
        if (existingAdmin == null) {
            Admin admin = new Admin();
            admin.setAdminName("Super Admin");
            admin.setAdminMail(defaultAdminMail);
            // admin.setAdminPass(defaultAdminPass);
            admin.setAdminPassEnc(passwordEncoder.encode(defaultAdminPass));
            admin.setSuperAdmin(true);

            adminRepository.save(admin);
            System.out.println("✅ Default Super Admin created successfully!");
        } else {
            System.out.println("⚡ Super Admin already exists, skipping creation.");
        }
    }

}

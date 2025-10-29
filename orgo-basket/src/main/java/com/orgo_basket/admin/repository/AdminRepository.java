package com.orgo_basket.admin.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.orgo_basket.admin.entity.Admin;

@Repository
public interface AdminRepository extends JpaRepository<Admin,Long> {

    Admin findByAdminMail(String mail);
    
}

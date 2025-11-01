//package com.orgo_basket.CatergorySection.config;
//
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.web.SecurityFilterChain;
//
//@Configuration
//public class CategorySecurityConfig {
//
//    @Bean(name = "categorySecurityFilterChain")
//    public SecurityFilterChain categorySecurityFilterChain(HttpSecurity http) throws Exception {
//        http
//            .securityMatcher("/category/**") // Apply only to category endpoints
//            .csrf(csrf -> csrf.disable())
//            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
//            .headers(headers -> headers.frameOptions(frame -> frame.disable()));
//
//        return http.build();
//    }
//}

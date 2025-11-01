//package com.orgo_basket.CatergorySection.config;
//
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.web.SecurityFilterChain;
//
//@Configuration
//public class SecurityConfig {
//
//    @Bean
//    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//        http
//            // Disable CSRF (important for Postman & REST APIs)
//            .csrf(csrf -> csrf.disable())
//
//            // Allow all requests without authentication
//            .authorizeHttpRequests(auth -> auth
//                .anyRequest().permitAll()
//            )
//
//            // Optional — disable frame options (useful for H2 console)
//            .headers(headers -> headers.frameOptions(frame -> frame.disable()));
//
//        return http.build();
//    }
//}

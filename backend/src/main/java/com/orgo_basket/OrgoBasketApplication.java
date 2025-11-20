package com.orgo_basket;

import java.util.HashMap; // You were missing this import
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OrgoBasketApplication {

    public static void main(String[] args) {
        // 1. Create an instance of the Spring Application
        SpringApplication app = new SpringApplication(OrgoBasketApplication.class);

        // 2. Create a map to hold our properties
        Map<String, Object> properties = new HashMap<>();

        // 3. *** THIS IS THE FIX ***
        //    Force the server to listen on all network interfaces (0.0.0.0)
        properties.put("server.address", "0.0.0.0");

        // 4. Apply the properties to the application instance
        app.setDefaultProperties(properties);

        // 5. Run the application with the forced properties
        app.run(args);

        System.out.println("Welcome to OrgoBasketApplication ");
    }
}

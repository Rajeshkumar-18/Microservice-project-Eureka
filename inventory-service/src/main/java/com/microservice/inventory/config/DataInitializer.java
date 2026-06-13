package com.microservice.inventory.config;

import com.microservice.inventory.model.Product;
import com.microservice.inventory.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initData(ProductRepository productRepository) {
        return args -> {
            if (productRepository.count() == 0) {
                productRepository.save(new Product("SKU-001", "Wireless Headphones", 50, new BigDecimal("79.99")));
                productRepository.save(new Product("SKU-002", "Mechanical Keyboard", 30, new BigDecimal("129.99")));
                productRepository.save(new Product("SKU-003", "USB-C Hub", 100, new BigDecimal("39.99")));
                productRepository.save(new Product("SKU-004", "4K Monitor", 15, new BigDecimal("349.99")));
                productRepository.save(new Product("SKU-005", "Ergonomic Mouse", 75, new BigDecimal("49.99")));
            }
        };
    }
}

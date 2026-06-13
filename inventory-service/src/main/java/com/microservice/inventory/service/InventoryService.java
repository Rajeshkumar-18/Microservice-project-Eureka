package com.microservice.inventory.service;

import com.microservice.inventory.dto.ReserveStockRequest;
import com.microservice.inventory.dto.StockCheckResponse;
import com.microservice.inventory.model.Product;
import com.microservice.inventory.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryService {

    private final ProductRepository productRepository;

    public InventoryService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductBySku(String sku) {
        return productRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + sku));
    }

    public StockCheckResponse checkStock(String sku, Integer quantity) {
        Product product = productRepository.findBySku(sku)
                .orElse(null);

        if (product == null) {
            return new StockCheckResponse(sku, false, 0, null, "Product not found");
        }

        boolean available = product.getQuantity() >= quantity;
        String message = available
                ? "Stock available"
                : "Insufficient stock. Available: " + product.getQuantity();

        return new StockCheckResponse(
                sku,
                available,
                product.getQuantity(),
                product.getPrice(),
                message
        );
    }

    @Transactional
    public Product reserveStock(ReserveStockRequest request) {
        Product product = getProductBySku(request.getSku());

        if (product.getQuantity() < request.getQuantity()) {
            throw new IllegalStateException("Insufficient stock for SKU: " + request.getSku());
        }

        product.setQuantity(product.getQuantity() - request.getQuantity());
        return productRepository.save(product);
    }
}

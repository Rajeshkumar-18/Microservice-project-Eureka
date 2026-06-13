package com.microservice.order.service;

import com.microservice.order.dto.CreateOrderRequest;
import com.microservice.order.dto.PaymentResponse;
import com.microservice.order.dto.ProcessPaymentRequest;
import com.microservice.order.dto.ProductResponse;
import com.microservice.order.dto.ReserveStockRequest;
import com.microservice.order.dto.StockCheckResponse;
import com.microservice.order.model.Order;
import com.microservice.order.model.OrderStatus;
import com.microservice.order.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class OrderService {

    private static final String INVENTORY_SERVICE = "http://inventory-service";
    private static final String PAYMENT_SERVICE = "http://payment-service";

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;

    public OrderService(OrderRepository orderRepository, RestTemplate restTemplate) {
        this.orderRepository = orderRepository;
        this.restTemplate = restTemplate;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));
    }

    public List<ProductResponse> getProducts() {
        ProductResponse[] products = restTemplate.getForObject(
                INVENTORY_SERVICE + "/api/inventory/products",
                ProductResponse[].class
        );
        if (products == null) {
            return Arrays.asList();
        }
        return Arrays.asList(products);
    }

    @Transactional
    public Order createOrder(CreateOrderRequest request) {
        validateRequest(request);

        StockCheckResponse stockCheck = restTemplate.getForObject(
                INVENTORY_SERVICE + "/api/inventory/check?sku={sku}&quantity={quantity}",
                StockCheckResponse.class,
                request.getProductSku(),
                request.getQuantity()
        );

        if (stockCheck == null || !stockCheck.isAvailable()) {
            String message = stockCheck != null ? stockCheck.getMessage() : "Unable to verify stock";
            throw new IllegalStateException(message);
        }

        BigDecimal totalAmount = stockCheck.getUnitPrice()
                .multiply(BigDecimal.valueOf(request.getQuantity()));

        Order order = new Order();
        order.setCustomerName(request.getCustomerName());
        order.setProductSku(request.getProductSku());
        order.setProductName(getProductName(request.getProductSku()));
        order.setQuantity(request.getQuantity());
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());
        order = orderRepository.save(order);

        try {
            ProcessPaymentRequest paymentRequest = new ProcessPaymentRequest(
                    order.getId(),
                    totalAmount,
                    request.getPaymentMethod() != null ? request.getPaymentMethod() : "CARD"
            );

            PaymentResponse payment = restTemplate.postForObject(
                    PAYMENT_SERVICE + "/api/payments/process",
                    paymentRequest,
                    PaymentResponse.class
            );

            if (payment == null) {
                throw new IllegalStateException("Payment processing failed");
            }

            restTemplate.postForObject(
                    INVENTORY_SERVICE + "/api/inventory/reserve",
                    new ReserveStockRequest(request.getProductSku(), request.getQuantity()),
                    ProductResponse.class
            );

            order.setPaymentId(payment.getId());
            order.setStatus(OrderStatus.CONFIRMED);
            return orderRepository.save(order);

        } catch (Exception ex) {
            order.setStatus(OrderStatus.FAILED);
            orderRepository.save(order);
            throw new IllegalStateException("Order failed: " + ex.getMessage(), ex);
        }
    }

    private void validateRequest(CreateOrderRequest request) {
        if (request.getCustomerName() == null || request.getCustomerName().trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name is required");
        }
        if (request.getProductSku() == null || request.getProductSku().trim().isEmpty()) {
            throw new IllegalArgumentException("Product SKU is required");
        }
        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }
    }

    private String getProductName(String sku) {
        try {
            ProductResponse product = restTemplate.getForObject(
                    INVENTORY_SERVICE + "/api/inventory/products/{sku}",
                    ProductResponse.class,
                    sku
            );
            return product != null ? product.getName() : sku;
        } catch (Exception ex) {
            return sku;
        }
    }
}

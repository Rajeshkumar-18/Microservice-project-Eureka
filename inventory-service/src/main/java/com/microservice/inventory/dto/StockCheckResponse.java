package com.microservice.inventory.dto;

import java.math.BigDecimal;

public class StockCheckResponse {

    private String sku;
    private boolean available;
    private Integer availableQuantity;
    private BigDecimal unitPrice;
    private String message;

    public StockCheckResponse() {
    }

    public StockCheckResponse(String sku, boolean available, Integer availableQuantity,
                              BigDecimal unitPrice, String message) {
        this.sku = sku;
        this.available = available;
        this.availableQuantity = availableQuantity;
        this.unitPrice = unitPrice;
        this.message = message;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public Integer getAvailableQuantity() {
        return availableQuantity;
    }

    public void setAvailableQuantity(Integer availableQuantity) {
        this.availableQuantity = availableQuantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

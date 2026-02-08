package com.buildiq.dto;

import java.math.BigDecimal;
import java.util.List;

public class ProductionSuggestionsResponse {
    public List<Item> items;
    public BigDecimal totalValue;

    public static class Item {
        public Long productId;
        public String productName;
        public BigDecimal unitPrice;
        public int suggestedQuantity;
        public BigDecimal totalValue;
    }
}
package com.buildiq.service;

import com.buildiq.dto.ProductionSuggestionsResponse;
import com.buildiq.entity.Product;
import com.buildiq.entity.ProductMaterial;
import com.buildiq.entity.RawMaterial;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@ApplicationScoped
public class ProductionSuggestionService {

    public ProductionSuggestionsResponse buildSuggestions() {
        // carrega estoque atual
        List<RawMaterial> rawMaterials = RawMaterial.listAll();
        Map<Long, BigDecimal> stock = new HashMap<>();
        for (RawMaterial rm : rawMaterials) {
            stock.put(rm.id, rm.stockQuantity == null ? BigDecimal.ZERO : rm.stockQuantity);
        }

        // carrega produtos e ordena por maior preço
        List<Product> products = Product.listAll();
        products.sort((a, b) -> {
            BigDecimal pa = a.price == null ? BigDecimal.ZERO : a.price;
            BigDecimal pb = b.price == null ? BigDecimal.ZERO : b.price;
            return pb.compareTo(pa);
        });

        List<ProductionSuggestionsResponse.Item> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (Product p : products) {
            // garante lista carregada
            p.materials.size();

            if (p.materials.isEmpty()) continue;

            Integer maxUnits = null;

            for (ProductMaterial pm : p.materials) {
                Long rmId = pm.rawMaterial.id;
                BigDecimal required = pm.requiredQuantity;

                if (required == null || required.compareTo(BigDecimal.ZERO) <= 0) {
                    maxUnits = 0;
                    break;
                }

                BigDecimal available = stock.getOrDefault(rmId, BigDecimal.ZERO);

                int unitsForThisRm = available
                        .divide(required, 0, RoundingMode.DOWN)
                        .intValue();

                maxUnits = (maxUnits == null) ? unitsForThisRm : Math.min(maxUnits, unitsForThisRm);

                if (maxUnits == 0) break;
            }

            if (maxUnits == null || maxUnits <= 0) continue;

            // debita estoque
            for (ProductMaterial pm : p.materials) {
                Long rmId = pm.rawMaterial.id;
                BigDecimal required = pm.requiredQuantity;
                BigDecimal available = stock.getOrDefault(rmId, BigDecimal.ZERO);

                BigDecimal consumed = required.multiply(BigDecimal.valueOf(maxUnits));
                stock.put(rmId, available.subtract(consumed));
            }

            ProductionSuggestionsResponse.Item it = new ProductionSuggestionsResponse.Item();
            it.productId = p.id;
            it.productName = p.name;
            it.unitPrice = p.price;
            it.suggestedQuantity = maxUnits;
            it.totalValue = (p.price == null ? BigDecimal.ZERO : p.price).multiply(BigDecimal.valueOf(maxUnits));

            items.add(it);
            total = total.add(it.totalValue);
        }

        ProductionSuggestionsResponse resp = new ProductionSuggestionsResponse();
        resp.items = items;
        resp.totalValue = total;
        return resp;
    }
}
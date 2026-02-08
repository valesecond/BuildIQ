package com.buildiq.production;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.buildiq.product.Product;
import com.buildiq.product.ProductRepository;
import com.buildiq.productmaterial.ProductMaterial;
import com.buildiq.productmaterial.ProductMaterialRepository;
import com.buildiq.rawmaterial.RawMaterial;
import com.buildiq.rawmaterial.RawMaterialRepository;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/production/suggestions")
@Produces(MediaType.APPLICATION_JSON)
public class ProductionSuggestionResource {

    private final ProductRepository productRepository;
    private final RawMaterialRepository rawMaterialRepository;
    private final ProductMaterialRepository productMaterialRepository;

    public ProductionSuggestionResource(
        ProductRepository productRepository,
        RawMaterialRepository rawMaterialRepository,
        ProductMaterialRepository productMaterialRepository
    ) {
        this.productRepository = productRepository;
        this.rawMaterialRepository = rawMaterialRepository;
        this.productMaterialRepository = productMaterialRepository;
    }

    @GET
    @Transactional
    public SuggestionsResponse getSuggestions() {
        Map<Long, BigDecimal> stockByRawMaterial = new HashMap<>();
        for (RawMaterial rawMaterial : rawMaterialRepository.listAll()) {
            stockByRawMaterial.put(rawMaterial.id, rawMaterial.stockQuantity);
        }

        List<Product> products = productRepository.listAll(Sort.by("price").descending());
        List<SuggestionItem> items = new ArrayList<>();

        for (Product product : products) {
            List<ProductMaterial> materials = productMaterialRepository.findByProduct(product);
            if (materials.isEmpty()) {
                continue;
            }

            int maxUnits = computeMaxUnits(materials, stockByRawMaterial);
            if (maxUnits <= 0) {
                continue;
            }

            for (ProductMaterial material : materials) {
                BigDecimal currentStock = stockByRawMaterial.getOrDefault(material.rawMaterial.id, BigDecimal.ZERO);
                BigDecimal consumed = material.requiredQuantity.multiply(BigDecimal.valueOf(maxUnits));
                stockByRawMaterial.put(material.rawMaterial.id, currentStock.subtract(consumed));
            }

            BigDecimal totalValue = product.price.multiply(BigDecimal.valueOf(maxUnits));
            items.add(new SuggestionItem(product.id, product.name, maxUnits, product.price, totalValue));
        }

        BigDecimal overallValue = items.stream()
            .map(SuggestionItem::totalValue)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        items.sort(Comparator.comparing(SuggestionItem::unitPrice).reversed());

        return new SuggestionsResponse(items, overallValue);
    }

    private int computeMaxUnits(List<ProductMaterial> materials, Map<Long, BigDecimal> stockByRawMaterial) {
        int maxUnits = Integer.MAX_VALUE;
        for (ProductMaterial material : materials) {
            if (material.requiredQuantity == null || material.requiredQuantity.signum() <= 0) {
                return 0;
            }
            BigDecimal stock = stockByRawMaterial.getOrDefault(material.rawMaterial.id, BigDecimal.ZERO);
            BigDecimal possible = stock.divide(material.requiredQuantity, 0, RoundingMode.DOWN);
            maxUnits = Math.min(maxUnits, possible.intValue());
        }
        return maxUnits == Integer.MAX_VALUE ? 0 : maxUnits;
    }

    public record SuggestionItem(
        Long productId,
        String productName,
        int suggestedQuantity,
        BigDecimal unitPrice,
        BigDecimal totalValue
    ) {
    }

    public record SuggestionsResponse(List<SuggestionItem> items, BigDecimal totalValue) {
    }
}

package com.buildiq.productmaterial;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.buildiq.product.Product;
import com.buildiq.product.ProductRepository;
import com.buildiq.rawmaterial.RawMaterial;
import com.buildiq.rawmaterial.RawMaterialRepository;

import io.quarkus.hibernate.orm.panache.Panache;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/products/{productId}/materials")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProductMaterialResource {

    private final ProductRepository productRepository;
    private final RawMaterialRepository rawMaterialRepository;
    private final ProductMaterialRepository productMaterialRepository;

    public ProductMaterialResource(
        ProductRepository productRepository,
        RawMaterialRepository rawMaterialRepository,
        ProductMaterialRepository productMaterialRepository
    ) {
        this.productRepository = productRepository;
        this.rawMaterialRepository = rawMaterialRepository;
        this.productMaterialRepository = productMaterialRepository;
    }

    @GET
    public List<ProductMaterialResponse> list(@PathParam("productId") Long productId) {
        Product product = productRepository.findByIdOptional(productId).orElseThrow(NotFoundException::new);
        return productMaterialRepository.findByProduct(product).stream()
            .map(ProductMaterialResponse::fromEntity)
            .toList();
    }

    @PUT
    @Transactional
    public List<ProductMaterialResponse> replace(
        @PathParam("productId") Long productId,
        @Valid List<ProductMaterialUpsertRequest> items
    ) {
        Product product = productRepository.findByIdOptional(productId).orElseThrow(NotFoundException::new);
        Map<Long, ProductMaterialUpsertRequest> uniqueItems = items.stream()
            .collect(Collectors.toMap(ProductMaterialUpsertRequest::rawMaterialId, item -> item, (a, b) -> b));

        List<RawMaterial> rawMaterials = rawMaterialRepository.list("id in ?1", uniqueItems.keySet());
        Map<Long, RawMaterial> rawMaterialMap = rawMaterials.stream()
            .collect(Collectors.toMap(rm -> rm.id, rm -> rm));

        if (rawMaterialMap.size() != uniqueItems.size()) {
            throw new NotFoundException("Raw material not found.");
        }

        productMaterialRepository.delete("product", product);

        uniqueItems.values().forEach(item -> {
            RawMaterial rawMaterial = rawMaterialMap.get(item.rawMaterialId());
            ProductMaterial material = new ProductMaterial();
            material.product = product;
            material.rawMaterial = rawMaterial;
            material.requiredQuantity = item.requiredQuantity();
            productMaterialRepository.persist(material);
        });

        Panache.getEntityManager().flush();

        return productMaterialRepository.findByProduct(product).stream()
            .map(ProductMaterialResponse::fromEntity)
            .toList();
    }

    public record ProductMaterialUpsertRequest(
        @NotNull Long rawMaterialId,
        @NotNull @Positive BigDecimal requiredQuantity
    ) {
    }

    public record ProductMaterialResponse(
        Long id,
        Long rawMaterialId,
        String rawMaterialName,
        BigDecimal requiredQuantity
    ) {
        public static ProductMaterialResponse fromEntity(ProductMaterial material) {
            return new ProductMaterialResponse(
                material.id,
                material.rawMaterial.id,
                material.rawMaterial.name,
                material.requiredQuantity
            );
        }
    }
}

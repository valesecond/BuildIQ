package com.buildiq.productmaterial;

import java.util.List;

import com.buildiq.product.Product;

import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ProductMaterialRepository implements PanacheRepository<ProductMaterial> {
    public List<ProductMaterial> findByProduct(Product product) {
        return list("product", product);
    }
}

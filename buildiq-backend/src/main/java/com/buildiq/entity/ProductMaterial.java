package com.buildiq.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

@Entity
@Table(
        name = "product_material",
        uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "raw_material_id"})
)
public class ProductMaterial extends PanacheEntity {

    // ✅ evita loop caso ProductMaterial seja serializado
    @JsonIgnore
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    public Product product;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "raw_material_id", nullable = false)
    public RawMaterial rawMaterial;

    @Column(name = "required_quantity", nullable = false, precision = 14, scale = 3)
    @Positive
    public BigDecimal requiredQuantity;
}
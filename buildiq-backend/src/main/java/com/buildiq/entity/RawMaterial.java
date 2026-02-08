package com.buildiq.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

@Entity
@Table(name = "raw_material")
public class RawMaterial extends PanacheEntity {

    @Column(nullable = false, unique = true, length = 50)
    @NotBlank
    public String code;

    @Column(nullable = false, length = 150)
    @NotBlank
    public String name;

    @Column(name = "stock_quantity", nullable = false, precision = 14, scale = 3)
    @PositiveOrZero
    public BigDecimal stockQuantity = BigDecimal.ZERO;
}
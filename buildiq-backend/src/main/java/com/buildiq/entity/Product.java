package com.buildiq.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "product")
public class Product extends PanacheEntity {

    @Column(nullable = false, unique = true, length = 50)
    @NotBlank
    public String code;

    @Column(nullable = false, length = 150)
    @NotBlank
    public String name;

    @Column(nullable = false, precision = 12, scale = 2)
    @Positive
    public BigDecimal price;

    // ✅ evita loop Product -> materials -> product -> materials...
    @JsonIgnore
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    public List<ProductMaterial> materials = new ArrayList<>();
}
package com.buildiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class ProductRequest {
    @NotBlank public String code;
    @NotBlank public String name;
    @Positive public BigDecimal price;
}
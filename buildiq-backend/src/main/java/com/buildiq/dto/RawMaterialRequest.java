package com.buildiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public class RawMaterialRequest {
    @NotBlank public String code;
    @NotBlank public String name;
    @PositiveOrZero public BigDecimal stockQuantity;
}
package com.buildiq.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class ProductMaterialUpsertRequest {
    @NotNull public Long rawMaterialId;
    @NotNull @Positive public BigDecimal requiredQuantity;
}
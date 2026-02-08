package com.buildiq.resource;

import com.buildiq.dto.ProductMaterialResponse;
import com.buildiq.dto.ProductMaterialUpsertRequest;
import com.buildiq.entity.Product;
import com.buildiq.entity.ProductMaterial;
import com.buildiq.entity.RawMaterial;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.ArrayList;
import java.util.List;

@Path("/products/{productId}/materials")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProductMaterialResource {

    @GET
    public List<ProductMaterialResponse> list(@PathParam("productId") Long productId) {
        Product product = Product.findById(productId);
        if (product == null) throw new NotFoundException("Product not found");

        // força carregar dentro do request (evita problemas de lazy quando serializar DTO)
        product.materials.size();

        List<ProductMaterialResponse> out = new ArrayList<>();
        for (ProductMaterial pm : product.materials) {
            ProductMaterialResponse r = new ProductMaterialResponse();
            r.id = pm.id;
            r.rawMaterialId = pm.rawMaterial.id;
            r.rawMaterialName = pm.rawMaterial.name;
            r.requiredQuantity = pm.requiredQuantity;
            out.add(r);
        }
        return out;
    }

    /**
     * Substitui a lista inteira de materiais do produto.
     */
    @PUT
    @Transactional
    public List<ProductMaterialResponse> upsertAll(
            @PathParam("productId") Long productId,
            @Valid List<ProductMaterialUpsertRequest> items
    ) {
        Product product = Product.findById(productId);
        if (product == null) throw new NotFoundException("Product not found");

        // remove tudo (orphanRemoval=true cuida do delete)
        product.materials.clear();

        if (items != null) {
            for (ProductMaterialUpsertRequest it : items) {
                RawMaterial rm = RawMaterial.findById(it.rawMaterialId);
                if (rm == null) {
                    throw new NotFoundException("Raw material not found: " + it.rawMaterialId);
                }

                ProductMaterial pm = new ProductMaterial();
                pm.product = product;
                pm.rawMaterial = rm;
                pm.requiredQuantity = it.requiredQuantity;

                product.materials.add(pm);
            }
        }

        // devolve no formato DTO
        List<ProductMaterialResponse> out = new ArrayList<>();
        for (ProductMaterial pm : product.materials) {
            ProductMaterialResponse r = new ProductMaterialResponse();
            r.id = pm.id;
            r.rawMaterialId = pm.rawMaterial.id;
            r.rawMaterialName = pm.rawMaterial.name;
            r.requiredQuantity = pm.requiredQuantity;
            out.add(r);
        }
        return out;
    }
}
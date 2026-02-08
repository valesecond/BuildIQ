package com.buildiq.product;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/products")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProductResource {

    private final ProductRepository repository;

    public ProductResource(ProductRepository repository) {
        this.repository = repository;
    }

    @GET
    public List<ProductResponse> list() {
        return repository.listAll(Sort.by("name"))
            .stream()
            .map(ProductResponse::fromEntity)
            .toList();
    }

    @GET
    @Path("/{id}")
    public ProductResponse get(@PathParam("id") Long id) {
        Product product = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);
        return ProductResponse.fromEntity(product);
    }

    @POST
    @Transactional
    public Response create(@Valid ProductRequest request) {
        Optional<Product> existing = repository.find("code", request.code()).firstResultOptional();
        if (existing.isPresent()) {
            return Response.status(Response.Status.CONFLICT)
                .entity(new ErrorResponse("Product code already exists."))
                .build();
        }

        Product product = new Product();
        applyRequest(product, request);
        repository.persist(product);
        return Response.status(Response.Status.CREATED).entity(ProductResponse.fromEntity(product)).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public ProductResponse update(@PathParam("id") Long id, @Valid ProductRequest request) {
        Product product = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);

        Optional<Product> existing = repository.find("code", request.code()).firstResultOptional();
        if (existing.isPresent() && !existing.get().id.equals(id)) {
            throw new jakarta.ws.rs.WebApplicationException("Product code already exists.", 409);
        }

        applyRequest(product, request);
        return ProductResponse.fromEntity(product);
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public Response delete(@PathParam("id") Long id) {
        Product product = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);
        repository.delete(product);
        return Response.noContent().build();
    }

    private void applyRequest(Product product, ProductRequest request) {
        product.code = request.code().trim();
        product.name = request.name().trim();
        product.price = request.price();
    }

    public record ProductRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull @PositiveOrZero BigDecimal price
    ) {
    }

    public record ProductResponse(Long id, String code, String name, BigDecimal price) {
        public static ProductResponse fromEntity(Product product) {
            return new ProductResponse(product.id, product.code, product.name, product.price);
        }
    }

    public record ErrorResponse(String message) {
    }
}

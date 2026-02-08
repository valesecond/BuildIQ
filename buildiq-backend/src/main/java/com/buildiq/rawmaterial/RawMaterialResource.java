package com.buildiq.rawmaterial;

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

@Path("/raw-materials")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class RawMaterialResource {

    private final RawMaterialRepository repository;

    public RawMaterialResource(RawMaterialRepository repository) {
        this.repository = repository;
    }

    @GET
    public List<RawMaterialResponse> list() {
        return repository.listAll(Sort.by("name"))
            .stream()
            .map(RawMaterialResponse::fromEntity)
            .toList();
    }

    @GET
    @Path("/{id}")
    public RawMaterialResponse get(@PathParam("id") Long id) {
        RawMaterial rawMaterial = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);
        return RawMaterialResponse.fromEntity(rawMaterial);
    }

    @POST
    @Transactional
    public Response create(@Valid RawMaterialRequest request) {
        Optional<RawMaterial> existing = repository.find("code", request.code()).firstResultOptional();
        if (existing.isPresent()) {
            return Response.status(Response.Status.CONFLICT)
                .entity(new ErrorResponse("Raw material code already exists."))
                .build();
        }

        RawMaterial rawMaterial = new RawMaterial();
        applyRequest(rawMaterial, request);
        repository.persist(rawMaterial);
        return Response.status(Response.Status.CREATED).entity(RawMaterialResponse.fromEntity(rawMaterial)).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public RawMaterialResponse update(@PathParam("id") Long id, @Valid RawMaterialRequest request) {
        RawMaterial rawMaterial = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);
        Optional<RawMaterial> existing = repository.find("code", request.code()).firstResultOptional();
        if (existing.isPresent() && !existing.get().id.equals(id)) {
            throw new jakarta.ws.rs.WebApplicationException("Raw material code already exists.", 409);
        }

        applyRequest(rawMaterial, request);
        return RawMaterialResponse.fromEntity(rawMaterial);
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public Response delete(@PathParam("id") Long id) {
        RawMaterial rawMaterial = repository.findByIdOptional(id).orElseThrow(NotFoundException::new);
        repository.delete(rawMaterial);
        return Response.noContent().build();
    }

    private void applyRequest(RawMaterial rawMaterial, RawMaterialRequest request) {
        rawMaterial.code = request.code().trim();
        rawMaterial.name = request.name().trim();
        rawMaterial.stockQuantity = request.stockQuantity();
    }

    public record RawMaterialRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull @PositiveOrZero BigDecimal stockQuantity
    ) {
    }

    public record RawMaterialResponse(Long id, String code, String name, BigDecimal stockQuantity) {
        public static RawMaterialResponse fromEntity(RawMaterial rawMaterial) {
            return new RawMaterialResponse(rawMaterial.id, rawMaterial.code, rawMaterial.name, rawMaterial.stockQuantity);
        }
    }

    public record ErrorResponse(String message) {
    }
}

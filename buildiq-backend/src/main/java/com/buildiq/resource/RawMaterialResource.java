package com.buildiq.resource;

import com.buildiq.dto.RawMaterialRequest;
import com.buildiq.entity.RawMaterial;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/raw-materials")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class RawMaterialResource {

    @GET
    public List<RawMaterial> list() {
        return RawMaterial.listAll();
    }

    @GET
    @Path("/{id}")
    public RawMaterial get(@PathParam("id") Long id) {
        RawMaterial rm = RawMaterial.findById(id);
        if (rm == null) throw new NotFoundException("Raw material not found");
        return rm;
    }

    @POST
    @Transactional
    public Response create(@Valid RawMaterialRequest req) {
        RawMaterial rm = new RawMaterial();
        rm.code = req.code;
        rm.name = req.name;
        rm.stockQuantity = req.stockQuantity;
        rm.persist();
        return Response.status(Response.Status.CREATED).entity(rm).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public RawMaterial update(@PathParam("id") Long id, @Valid RawMaterialRequest req) {
        RawMaterial rm = RawMaterial.findById(id);
        if (rm == null) throw new NotFoundException("Raw material not found");

        rm.code = req.code;
        rm.name = req.name;
        rm.stockQuantity = req.stockQuantity;
        return rm;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public Response delete(@PathParam("id") Long id) {
        boolean deleted = RawMaterial.deleteById(id);
        if (!deleted) throw new NotFoundException("Raw material not found");
        return Response.noContent().build();
    }
}
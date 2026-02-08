package com.buildiq.resource;

import com.buildiq.dto.ProductRequest;
import com.buildiq.entity.Product;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/products")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProductResource {

    @GET
    public List<Product> list() {
        return Product.listAll();
    }

    @GET
    @Path("/{id}")
    public Product get(@PathParam("id") Long id) {
        Product p = Product.findById(id);
        if (p == null) throw new NotFoundException("Product not found");
        return p;
    }

    @POST
    @Transactional
    public Response create(@Valid ProductRequest req) {
        Product p = new Product();
        p.code = req.code;
        p.name = req.name;
        p.price = req.price;
        p.persist();
        return Response.status(Response.Status.CREATED).entity(p).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public Product update(@PathParam("id") Long id, @Valid ProductRequest req) {
        Product p = Product.findById(id);
        if (p == null) throw new NotFoundException("Product not found");

        p.code = req.code;
        p.name = req.name;
        p.price = req.price;
        return p;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public Response delete(@PathParam("id") Long id) {
        boolean deleted = Product.deleteById(id);
        if (!deleted) throw new NotFoundException("Product not found");
        return Response.noContent().build();
    }
}
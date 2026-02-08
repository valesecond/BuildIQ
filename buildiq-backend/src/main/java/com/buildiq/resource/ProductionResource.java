package com.buildiq.resource;

import com.buildiq.dto.ProductionSuggestionsResponse;
import com.buildiq.service.ProductionSuggestionService;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/production")
@Produces(MediaType.APPLICATION_JSON)
public class ProductionResource {

    private final ProductionSuggestionService service;

    public ProductionResource(ProductionSuggestionService service) {
        this.service = service;
    }

    @GET
    @Path("/suggestions")
    public ProductionSuggestionsResponse suggestions() {
        return service.buildSuggestions();
    }
}
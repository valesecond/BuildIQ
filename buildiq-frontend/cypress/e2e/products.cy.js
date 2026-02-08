describe("Products flow", () => {
    it("creates and lists a product", () => {
        cy.visit("http://localhost:5173");

        cy.get('[data-cy="product-code"]').type("P10");
        cy.get('[data-cy="product-name"]').type("Test Product");
        cy.get('[data-cy="product-price"]').type("123");
        cy.get('[data-cy="product-add"]').click();

        cy.contains("Test Product").should("exist");
    });
});
import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

@QuarkusTest
public class ProductionSuggestionsTest {

    @Test
    void shouldSuggestHigherPriceFirst() {
        // Raw materials
        given().contentType(ContentType.JSON)
                .body("{\"code\":\"STEEL_T\",\"name\":\"Steel\",\"stockQuantity\":10}")
                .post("/raw-materials")
                .then().statusCode(anyOf(is(201), is(200)));

        // Products
        given().contentType(ContentType.JSON)
                .body("{\"code\":\"P1\",\"name\":\"Expensive\",\"price\":100}")
                .post("/products")
                .then().statusCode(201);

        given().contentType(ContentType.JSON)
                .body("{\"code\":\"P2\",\"name\":\"Cheap\",\"price\":10}")
                .post("/products")
                .then().statusCode(201);

        // Associate: product 1 needs 5 steel -> max 2 units (10/5)
        given().contentType(ContentType.JSON)
                .body("[{\"rawMaterialId\":1,\"requiredQuantity\":5}]")
                .put("/products/1/materials")
                .then().statusCode(200);

        // product 2 needs 1 steel -> would be 10, but expensive should consume first
        given().contentType(ContentType.JSON)
                .body("[{\"rawMaterialId\":1,\"requiredQuantity\":1}]")
                .put("/products/2/materials")
                .then().statusCode(200);

        // Suggestions
        given()
                .get("/production/suggestions")
                .then()
                .statusCode(200)
                .body("items.size()", greaterThan(0))
                .body("items[0].productName", equalTo("Expensive"))
                .body("items[0].suggestedQuantity", equalTo(2));
    }
}
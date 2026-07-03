package tests;

import base.BaseTest;
import io.restassured.RestAssured;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.*;

public class UserApiTests extends BaseTest {

    @Test(description = "Verify that fetching all users returns a 200 OK and a non-empty list")
    public void testGetAllUsers() {
        RestAssured.given()
                .spec(requestSpec)
                .when()
                .get("/users")
                .then()
                .statusCode(200)
                .body("size()", greaterThan(0))
                .body("[0].email", notNullValue());
    }

    @Test(description = "Verify that a new user can be registered successfully")
    public void testRegisterNewUser() {
        Map<String, String> payload = new HashMap<>();
        payload.put("name", "John Doe API");
        payload.put("email", "johndoe_" + System.currentTimeMillis() + "@example.com");
        payload.put("password", "password123");

        RestAssured.given()
                .spec(requestSpec)
                .body(payload)
                .when()
                .post("/register")
                .then()
                .statusCode(201)
                .body("token", notNullValue())
                .body("user.name", equalTo("John Doe API"));
    }
}

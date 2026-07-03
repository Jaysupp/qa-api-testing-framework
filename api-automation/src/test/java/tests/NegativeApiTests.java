package tests;

import base.BaseTest;
import io.restassured.RestAssured;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import utils.AuthHelper;

import java.util.HashMap;
import java.util.Map;

public class NegativeApiTests extends BaseTest {
    private String userToken;

    @BeforeClass
    public void getTokens() {
        userToken = AuthHelper.getUserToken();
    }

    @Test(description = "Verify empty request body returns 400")
    public void testEmptyRequestBody() {
        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .body("{}")
                .when()
                .post("/questions")
                .then()
                .statusCode(400);
    }

    @Test(description = "Verify extremely long question title returns 400")
    public void testExtremelyLongQuestionTitle() {
        String longTitle = "a".repeat(256);
        Map<String, Object> payload = new HashMap<>();
        payload.put("topicId", 1);
        payload.put("title", longTitle);
        payload.put("body", "Test body");

        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .body(payload)
                .when()
                .post("/questions")
                .then()
                .statusCode(400);
    }

    @Test(description = "Verify SQL injection-like input is handled gracefully (returns 201 without breaking)")
    public void testSqlInjectionLikeInput() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("topicId", 1);
        payload.put("title", "'; DROP TABLE questions;--");
        payload.put("body", "Test body");

        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .body(payload)
                .when()
                .post("/questions")
                .then()
                .statusCode(201);
    }

    @Test(description = "Verify invalid token returns 401")
    public void testInvalidToken() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("topicId", 1);
        payload.put("title", "Test");
        payload.put("body", "Test body");

        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer INVALID_TOKEN")
                .body(payload)
                .when()
                .post("/questions")
                .then()
                .statusCode(401);
    }

    @Test(description = "Verify expired token simulation returns 401")
    public void testExpiredToken() {
        // Since we don't have real JWT expiration, we simulate it by sending a malformed or known rejected token structure
        String expiredSimulatedToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImV4cCI6MTUwMDAwMDAwMH0.mock-signature";
        Map<String, Object> payload = new HashMap<>();
        payload.put("topicId", 1);
        payload.put("title", "Test");
        payload.put("body", "Test body");

        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + expiredSimulatedToken)
                .body(payload)
                .when()
                .post("/questions")
                .then()
                .statusCode(401);
    }

    @Test(description = "Verify negative page numbers return 400")
    public void testNegativePageNumbers() {
        RestAssured.given()
                .spec(requestSpec)
                .when()
                .get("/questions?page=-1")
                .then()
                .statusCode(400);
    }

    @Test(description = "Verify non-existent resource ID returns 404")
    public void testNonExistentResourceId() {
        RestAssured.given()
                .spec(requestSpec)
                .when()
                .get("/questions/999999")
                .then()
                .statusCode(404);
    }
}

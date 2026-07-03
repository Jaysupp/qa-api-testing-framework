package tests;

import base.BaseTest;
import io.restassured.RestAssured;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import utils.AuthHelper;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.*;

public class AnswerApiTests extends BaseTest {

    private String userToken;
    private String adminToken;
    private int createdAnswerId;

    @BeforeClass
    public void getTokens() {
        userToken = AuthHelper.getUserToken();
        adminToken = AuthHelper.getAdminToken();
    }

    @Test(description = "Verify GET /answers returns 200")
    public void testGetAllAnswers() {
        RestAssured.given()
                .spec(requestSpec)
                .when()
                .get("/answers")
                .then()
                .statusCode(200)
                .body("size()", greaterThan(0));
    }

    @Test(description = "Verify authenticated user can create an answer")
    public void testCreateAnswer() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("questionId", 1);
        payload.put("body", "REST Assured is highly recommended for Java API Testing.");

        createdAnswerId = RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .body(payload)
                .when()
                .post("/answers")
                .then()
                .statusCode(201)
                .extract().jsonPath().getInt("id");
    }

    @Test(description = "Verify admin can delete answer", dependsOnMethods = "testCreateAnswer")
    public void testAdminCanDeleteAnswer() {
        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + adminToken)
                .when()
                .delete("/answers/" + createdAnswerId)
                .then()
                .statusCode(200);
    }
}

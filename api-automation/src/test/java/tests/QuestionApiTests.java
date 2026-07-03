package tests;

import base.BaseTest;
import io.restassured.RestAssured;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import utils.AuthHelper;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.*;

public class QuestionApiTests extends BaseTest {

    private String userToken;
    private String adminToken;
    private int createdQuestionId;

    @BeforeClass
    public void getTokens() {
        userToken = AuthHelper.getUserToken();
        adminToken = AuthHelper.getAdminToken();
    }

    @Test(description = "Verify GET /questions returns 200")
    public void testGetAllQuestions() {
        RestAssured.given()
                .spec(requestSpec)
                .when()
                .get("/questions")
                .then()
                .statusCode(200)
                .body("size()", greaterThan(0));
    }

    @Test(description = "Verify GET /questions pagination returns correct count")
    public void testGetQuestionsPagination() {
        RestAssured.given()
                .spec(requestSpec)
                .queryParam("page", 1)
                .queryParam("limit", 2)
                .when()
                .get("/questions")
                .then()
                .statusCode(200)
                .body("size()", equalTo(2))
                .header("X-Total-Count", notNullValue());
    }

    @Test(description = "Verify authenticated user can create a question")
    public void testCreateQuestion() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("topicId", 1);
        payload.put("title", "Is REST Assured good?");
        payload.put("body", "I want to know if it's the best for Java.");

        createdQuestionId = RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .body(payload)
                .when()
                .post("/questions")
                .then()
                .statusCode(201)
                .extract().jsonPath().getInt("id");
    }

    @Test(description = "Verify user cannot delete question (403)", dependsOnMethods = "testCreateQuestion")
    public void testUserCannotDeleteQuestion() {
        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + userToken)
                .when()
                .delete("/questions/" + createdQuestionId)
                .then()
                .statusCode(403);
    }

    @Test(description = "Verify admin can delete question", dependsOnMethods = "testUserCannotDeleteQuestion")
    public void testAdminCanDeleteQuestion() {
        RestAssured.given()
                .spec(requestSpec)
                .header("Authorization", "Bearer " + adminToken)
                .when()
                .delete("/questions/" + createdQuestionId)
                .then()
                .statusCode(200);
    }
}

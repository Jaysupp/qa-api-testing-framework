package utils;

import io.restassured.RestAssured;
import io.restassured.response.Response;

import java.util.HashMap;
import java.util.Map;

public class AuthHelper {

    private static String adminToken;
    private static String userToken;
    private static String adminEmail;

    /**
     * Gets an admin token by dynamically finding the admin email first.
     */
    public static String getAdminToken() {
        if (adminToken != null) return adminToken;

        if (adminEmail == null) {
            // Fetch users to find admin email
            Response usersResponse = RestAssured.given()
                    .baseUri(ConfigHelper.BASE_URL)
                    .when()
                    .get("/users")
                    .then()
                    .statusCode(200)
                    .extract().response();
            
            adminEmail = usersResponse.jsonPath().getString("find { it.role == 'admin' }.email");
        }

        Map<String, String> credentials = new HashMap<>();
        credentials.put("email", adminEmail);
        credentials.put("password", "password123");

        Response response = RestAssured.given()
                .baseUri(ConfigHelper.BASE_URL)
                .contentType("application/json")
                .body(credentials)
                .when()
                .post("/login")
                .then()
                .statusCode(200)
                .extract().response();

        adminToken = response.jsonPath().getString("token");
        return adminToken;
    }

    /**
     * Registers a new user and returns their token.
     */
    public static String getUserToken() {
        if (userToken != null) return userToken;

        Map<String, String> payload = new HashMap<>();
        payload.put("name", "Auto Test User");
        payload.put("email", "testuser_" + System.currentTimeMillis() + "@example.com");
        payload.put("password", "password123");

        Response response = RestAssured.given()
                .baseUri(ConfigHelper.BASE_URL)
                .contentType("application/json")
                .body(payload)
                .when()
                .post("/register")
                .then()
                .statusCode(201)
                .extract().response();

        userToken = response.jsonPath().getString("token");
        return userToken;
    }
}

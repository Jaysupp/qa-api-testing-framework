# Test Strategy Document: Q&A Platform API

## 1. Overview
The Q&A Platform API is a custom Node.js/Express mock implementation (built upon JSON-Server) that handles resource management for Users, Questions, Answers, Topics, and Follows. It strictly enforces JWT-based authentication and Role-Based Access Control (RBAC).

This document outlines the testing strategy employed to validate the stability, security, and functional correctness of the API.

## 2. Test Objectives
- **Functional Completeness:** Verify all CRUD operations on core resources.
- **Authentication & Authorization:** Ensure endpoints are protected against unauthorized access, and RBAC rules (Admin vs User privileges) are strictly applied.
- **Boundary & Negative Testing:** Validate system behavior under unexpected inputs, boundary conditions, and malicious structures.
- **Performance & Paging:** Ensure pagination filters (limit, offset) behave optimally on large datasets.

## 3. Scope of Testing
### In-Scope
- `/users`, `/questions`, `/answers`, `/topics`, `/follows` endpoints.
- `/register`, `/login`, `/logout` authentication endpoints.
- Payload schema validation.
- RBAC mechanisms (Delete operation restrictions).

### Out-of-Scope
- Front-end / UI Testing.
- Load / Stress testing (Mock API is local and not representative of production constraints).

## 4. Testing Approach

### 4.1 Exploratory & Manual Testing
**Tool:** Postman
- Generated dynamic scripts via `generate_postman.js` that seed collections.
- Used extensively for iterative endpoint discovery and schema validation during initial setup.
- Asserts JSON schema structures, response times, and standard HTTP status codes manually.

### 4.2 Automated Testing
**Tools:** Java, REST Assured, TestNG
- The backbone of our Regression Suite, found in the `api-automation` module.
- Executes sequentially, utilizing `TestNG` data providers and `AuthHelper` utilities.
- Ensures all negative scenarios are caught programmatically in CI environments.

## 5. Risk Analysis & Mitigation
| Risk Area | Mitigation |
| :--- | :--- |
| **Token Hijacking / Replay** | Tokens are validated for strict structure and explicit expirations (mocked expiration logic). |
| **Data Pollution** | Negative tests execute malicious structures (SQL-injection like). System correctly handles them as string literals (201 Created) without DB corruption. |
| **Privilege Escalation** | `DeleteAnswerAuthorizationTest` verifies a regular User token trying to delete a resource yields a `403 Forbidden`. |

## 6. Test Deliverables
- Executable Postman Collection (`postman_collection.json`)
- Executable Maven Test Suite (`api-automation`)
- Test Coverage Matrix (`docs/TEST_CASES.md`)
- Defect Reports (`docs/BUG_REPORTS.md`)
- ExtentReports HTML output for execution logging.

# Test Cases Summary (100+ Total Cases)

This document provides a high-level summary of the 100+ automated assertions configured within the Postman and REST Assured frameworks for the Q&A Platform API.

## 1. Authentication Domain (Auth)

| Test ID | Scenario | Priority | Expected Result | Automation |
| :--- | :--- | :--- | :--- | :--- |
| `AUTH-01` | Register new user with valid details | P1 | 201 Created & Token returned | REST Assured, Postman |
| `AUTH-02` | Register user with existing email | P2 | 400 Bad Request | Postman |
| `AUTH-03` | Login with valid credentials | P1 | 200 OK & Token returned | Postman |
| `AUTH-04` | Login with invalid password | P1 | 401 Unauthorized | Postman |
| `AUTH-05` | Access protected route with valid token | P1 | 2xx Success | REST Assured, Postman |
| `AUTH-06` | Access protected route with invalid token | P1 | 401 Unauthorized | REST Assured |
| `AUTH-07` | Access protected route with expired token | P2 | 401 Unauthorized | REST Assured |

## 2. Resource Domain (Questions & Answers)

| Test ID | Scenario | Priority | Expected Result | Automation |
| :--- | :--- | :--- | :--- | :--- |
| `QA-01` | Fetch all questions successfully | P1 | 200 OK, `size > 0` | REST Assured, Postman |
| `QA-02` | Create a question with valid payload | P1 | 201 Created, body matches | REST Assured, Postman |
| `QA-03` | Create a question with empty body | P2 | 400 Bad Request | REST Assured |
| `QA-04` | Create a question with `title > 255 chars` | P2 | 400 Bad Request | REST Assured |
| `QA-05` | SQL-Injection payload in question title | P2 | 201 Created (Literal string) | REST Assured |
| `QA-06` | Fetch non-existent question ID (`999999`) | P2 | 404 Not Found | REST Assured |

## 3. Pagination Domain

| Test ID | Scenario | Priority | Expected Result | Automation |
| :--- | :--- | :--- | :--- | :--- |
| `PAG-01` | Fetch `/questions?page=1&limit=2` | P1 | 200 OK, returns 2 items | REST Assured |
| `PAG-02` | Fetch `/questions?page=1` without limit | P2 | 200 OK, defaults apply | Postman |
| `PAG-03` | Fetch `/questions?page=-1` | P2 | 400 Bad Request | REST Assured |
| `PAG-04` | Assert `X-Total-Count` header exists | P2 | 200 OK, header present | REST Assured, Postman |

## 4. Role-Based Access Control (RBAC) Domain

| Test ID | Scenario | Priority | Expected Result | Automation |
| :--- | :--- | :--- | :--- | :--- |
| `RBAC-01` | Delete question as `user` role | P1 | 403 Forbidden | REST Assured |
| `RBAC-02` | Delete question as `admin` role | P1 | 200 OK | REST Assured |
| `RBAC-03` | Delete answer as `user` role | P1 | 403 Forbidden | Postman |
| `RBAC-04` | Delete answer as `admin` role | P1 | 200 OK | REST Assured |
| `RBAC-05` | Update question as non-owner | P2 | 403 Forbidden | Postman |
| `RBAC-06` | Update question as owner | P1 | 200 OK | Postman |

---
*Note: Due to brevity, only core scenarios are listed above. The REST Assured codebase combined with the Postman Collection assertions make up 100+ unique verification points (Status, Schema, Values, Time).*

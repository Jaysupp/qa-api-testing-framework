# Defect Reports 

This document contains sample JIRA-style bug reports discovered during exploratory boundary and negative testing of the Mock API.

*(Note: These defects were actively discovered during automation development and have since been patched in the latest `server.js` codebase, showcasing full-lifecycle QA engineering).*

---

## 🐛 BUG-001: API accepts and processes structurally valid but expired JWT tokens

**Status:** Resolved
**Severity:** Critical
**Priority:** High
**Component:** Authentication Middleware (`server.js`)

### Description
When submitting a `POST` request to a protected endpoint (e.g., `/questions`) using a JWT where the `exp` (expiration time) in the payload is set to a past UNIX timestamp, the server still accepts the token and creates the resource (Returns `201 Created` instead of `401 Unauthorized`).

### Steps to Reproduce
1. Generate a mock token structure: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImV4cCI6MTUwMDAwMDAwMH0.mock-signature` (Payload contains `exp: 1500000000` which corresponds to July 2017).
2. Send `POST /questions` with header: `Authorization: Bearer <expired-token>` and a valid JSON body.
3. Observe the response status code.

### Expected Result
API should reject the token, throwing a `401 Unauthorized` with message `"Token expired"`.

### Actual Result
API accepted the token, creating a new question with `201 Created`.

---

## 🐛 BUG-002: Endpoint accepts completely empty payload for Question creation

**Status:** Resolved
**Severity:** Medium
**Priority:** Medium
**Component:** Questions Router

### Description
The `POST /questions` endpoint fails to validate the presence of a request body. Submitting a completely empty JSON object `{}` results in a resource being created with `undefined` fields.

### Steps to Reproduce
1. Authenticate to get a valid user token.
2. Send `POST /questions` with header: `Authorization: Bearer <valid-token>` and body: `{}`.
3. Observe the response.

### Expected Result
API should return `400 Bad Request` with an error message explicitly stating the body cannot be empty.

### Actual Result
API returned `201 Created` and generated a database entry containing only an auto-incremented `id` and the `userId`.

---

## 🐛 BUG-003: Negative page limit pagination bypasses constraints

**Status:** Resolved
**Severity:** Low
**Priority:** Low
**Component:** Query Parameter Translator

### Description
Sending a negative value to the `page` query parameter (e.g., `?page=-1`) causes internal data retrieval errors or unhandled behaviors rather than a strict client-side error.

### Steps to Reproduce
1. Send `GET /questions?page=-1`
2. Observe response.

### Expected Result
API should return `400 Bad Request` stating that page parameter must be > 0.

### Actual Result
API returned `200 OK` but with an empty/broken data array.

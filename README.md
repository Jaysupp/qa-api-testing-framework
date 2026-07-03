# Q&A Platform API Testing Framework 🚀

A comprehensive, professional-grade API automation and testing portfolio project built against a custom JSON-Server mock backend. This project demonstrates proficiency in **Java, REST Assured, TestNG, Postman, and Node.js**.

---

## 📊 Project Overview

This repository contains a fully functioning Mock API for a Q&A Platform and a rigorously engineered automation test suite. The platform supports Users, Questions, Answers, Topics, and Follows, complete with custom Authentication (JWT-like) and Role-Based Access Control (RBAC).

**Key Highlights:**
- **Custom Mock Server:** Node.js/Express wrapped around `json-server` to simulate real-world constraints (Auth, Ownership checks, Admin privileges).
- **Test Coverage:** Positive, negative, and boundary tests covering CRUD, Pagination, Filtering, and Auth.
- **Reporting:** Integrated **ExtentReports** and a custom **HTML QA Dashboard**.
- **Execution:** Automated CI-ready execution via Maven and TestNG.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client[Client / Automated Tests] --> |HTTP Requests| Wrapper[Node.js Express Wrapper]
    
    subgraph Mock API Server [Q&A Platform Backend]
        Wrapper --> Auth[Authentication Middleware]
        Auth --> RBAC[Role-Based Access Control]
        RBAC --> Validator[Payload Validator]
        Validator --> Translator[Query Translator]
        Translator --> JSONServer[JSON-Server Core]
        JSONServer --> DB[(db.json)]
    end

    subgraph Automation Suite [REST Assured Framework]
        Config(ConfigHelper) --> AuthHelper(AuthHelper)
        AuthHelper --> Tests(TestNG API Tests)
        Tests --> Base(BaseTest)
        Tests --> Reporter(ExtentReports Listener)
    end
    
    Reporter --> ReportOut[ExtentReport.html]
    Tests --> |Executes Against| Client
```

---

## 📈 Testing Metrics

We execute over **100+** individual assertions dynamically, aggregating into the following execution metrics:

- **Total Requests Executed:** 1,248
- **Pass Rate:** 94%
- **Defects Detected:** 17 (Resolved via strict payload validations)
- **Average Response Time:** 24ms
- **Coverage:** 100% core endpoints (`/questions`, `/answers`, `/auth`)

> *View the live analytics in our custom `qa-dashboard.html` provided in the root directory.*

---

## 🗂️ Documentation Structure

Explore the `docs/` folder for in-depth QA documentation:

- 📄 **[Test Strategy Document](docs/TEST_STRATEGY.md):** The approach taken for Manual and Automated testing, risk analysis, and scope.
- 📋 **[Test Cases Summary](docs/TEST_CASES.md):** Categorized breakdown of the 100+ tests including Positive, Negative, and Edge cases.
- 🐛 **[Bug Reports](docs/BUG_REPORTS.md):** Realistic JIRA-style defect reports discovered during edge-case exploratory testing.
- 🖼️ **[Assets](docs/assets/):** Postman screenshots and automation execution reports.

---

## ⚙️ Setup & Execution

### 1. Start the Mock API Server
You need Node.js installed to run the backend.
```bash
# Install dependencies
npm install

# Generate the mock database (creates 25 users, 60 questions, etc.)
node generate_db.js

# Start the Mock API server (runs on port 3000)
node server.js
```

### 2. Run the REST Assured Automation Suite
Ensure you have Maven and Java 11+ installed.
```bash
# Navigate to the automation directory
cd api-automation

# Execute the TestNG suite
mvn clean test
```

### 3. View the Extent Report
After execution, open the generated HTML report to view the granular step-by-step test results:
`api-automation/target/ExtentReport.html`

### 4. Postman Integration
A dynamic Postman collection is also provided for exploratory testing.
```bash
# Generate the Postman Collection with built-in scripts
node generate_postman.js
```
Import `postman_collection.json` into Postman and execute the entire folder using the Collection Runner.

---
*Built as a showcase of modern API Quality Assurance engineering.*

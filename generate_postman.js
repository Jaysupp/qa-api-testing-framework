const fs = require('fs');

const collection = {
  info: {
    name: "Q&A Platform API Tests",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:3000", type: "string" },
    { key: "adminEmail", value: "", type: "string" },
    { key: "adminToken", value: "", type: "string" },
    { key: "userToken", value: "", type: "string" },
    { key: "createdQuestionId", value: "", type: "string" },
    { key: "createdAnswerId", value: "", type: "string" }
  ],
  item: []
};

const commonTests = `
pm.test("Response time is less than 500ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(500);
});
`;

function createRequest(name, method, path, tests, body = null, tokenVar = null) {
  const req = {
    name,
    event: [
      {
        listen: "test",
        script: {
          exec: (commonTests + "\n" + tests).split("\n"),
          type: "text/javascript"
        }
      }
    ],
    request: {
      method,
      header: [
        { key: "Content-Type", value: "application/json" }
      ],
      url: {
        raw: "{{baseUrl}}" + path,
        host: ["{{baseUrl}}"],
        path: path.split('/').filter(p => p),
        query: []
      }
    }
  };

  // Extract query params from path if they exist
  if (path.includes('?')) {
      const parts = path.split('?');
      req.request.url.path = parts[0].split('/').filter(p => p);
      const queryParams = parts[1].split('&').map(pair => {
          const [key, value] = pair.split('=');
          return { key, value };
      });
      req.request.url.query = queryParams;
  }

  if (body) {
    let rawBody = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
    // Remove quotes around postman variables
    rawBody = rawBody.replace(/"{{(.*?)}}"/g, '"{{$1}}"');
    req.request.body = {
      mode: "raw",
      raw: rawBody
    };
  }

  if (tokenVar) {
    req.request.auth = {
      type: "bearer",
      bearer: [
        { key: "token", value: "{{" + tokenVar + "}}", type: "string" }
      ]
    };
  }

  return req;
}

// 1. Authentication
const authFolder = {
  name: "1. Authentication",
  item: [
    createRequest("Get Users to extract Admin email", "GET", "/users", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      var jsonData = pm.response.json();
      var admin = jsonData.find(u => u.role === 'admin');
      pm.collectionVariables.set("adminEmail", admin.email);
    `),
    createRequest("Login Admin (Success)", "POST", "/login", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      var jsonData = pm.response.json();
      pm.test("Has valid token", function () {
          pm.expect(jsonData.token).to.be.a('string');
      });
      pm.collectionVariables.set("adminToken", jsonData.token);
    `, `{ "email": "{{adminEmail}}", "password": "password123" }`),
    createRequest("Register User (Success)", "POST", "/register", `
      pm.test("Status code is 201", function () { pm.response.to.have.status(201); });
      var jsonData = pm.response.json();
      pm.collectionVariables.set("userToken", jsonData.token);
    `, { name: "Test User", email: "testuser_" + Date.now() + "@example.com", password: "password123" }),
    createRequest("Register User (Negative - Missing fields)", "POST", "/register", `
      pm.test("Status code is 400", function () { pm.response.to.have.status(400); });
      pm.test("Error message is present", function () {
          pm.expect(pm.response.json().error).to.eql('Name, email, and password are required');
      });
    `, { email: "missingname@example.com" }),
    createRequest("Login (Negative - Invalid credentials)", "POST", "/login", `
      pm.test("Status code is 401", function () { pm.response.to.have.status(401); });
    `, { email: "wrong@example.com", password: "wrong" })
  ]
};

// 2. Questions (CRUD, Pagination, Sorting, RBAC)
const questionsFolder = {
  name: "2. Questions",
  item: [
    createRequest("Get All Questions", "GET", "/questions", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      pm.test("Response is an array", function () {
          pm.expect(pm.response.json()).to.be.an('array');
      });
    `),
    createRequest("Get Questions with Pagination", "GET", "/questions?page=1&limit=5", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      pm.test("Response returns exactly 5 items", function () {
          pm.expect(pm.response.json().length).to.eql(5);
      });
      pm.test("X-Total-Count header exists", function () {
          pm.expect(pm.response.headers.has('X-Total-Count')).to.be.true;
      });
    `),
    createRequest("Filter Questions by Topic", "GET", "/questions?topic=2", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      pm.test("All items belong to topic 2", function () {
          var data = pm.response.json();
          data.forEach(q => pm.expect(q.topicId).to.eql("2")); // topic can be string or int
      });
    `),
    createRequest("Sort Questions by most answered", "GET", "/questions?sort=most_answered", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
      pm.test("Questions are sorted descending by answer count", function () {
          var data = pm.response.json();
          if(data.length >= 2) {
              pm.expect(data[0].answerCount).to.be.at.least(data[1].answerCount);
          }
      });
    `),
    createRequest("Create Question (Success as User)", "POST", "/questions", `
      pm.test("Status code is 201", function () { pm.response.to.have.status(201); });
      var jsonData = pm.response.json();
      pm.collectionVariables.set("createdQuestionId", jsonData.id);
    `, { topicId: 1, title: "Test Question via Postman", body: "This is a test body." }, "userToken"),
    createRequest("Edit Question (Negative - Not Owner)", "PUT", "/questions/{{createdQuestionId}}", `
      pm.test("Status code is 403 Forbidden", function () { pm.response.to.have.status(403); });
    `, { title: "Hacked title", body: "Hacked body" }, "adminToken"), // admin is not the owner!
    createRequest("Edit Question (Success - Owner)", "PUT", "/questions/{{createdQuestionId}}", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
    `, { title: "Updated title", body: "Updated body" }, "userToken"),
    createRequest("Delete Question (Negative - User)", "DELETE", "/questions/{{createdQuestionId}}", `
      pm.test("Status code is 403", function () { pm.response.to.have.status(403); });
    `, null, "userToken"),
    createRequest("Delete Question (Success - Admin)", "DELETE", "/questions/{{createdQuestionId}}", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
    `, null, "adminToken"),
    createRequest("Get Invalid Question ID", "GET", "/questions/999999", `
      pm.test("Status code is 404", function () { pm.response.to.have.status(404); });
    `)
  ]
};

// 3. Answers
const answersFolder = {
  name: "3. Answers",
  item: [
    createRequest("Create Answer", "POST", "/answers", `
      pm.test("Status code is 201", function () { pm.response.to.have.status(201); });
      var jsonData = pm.response.json();
      pm.collectionVariables.set("createdAnswerId", jsonData.id);
    `, { questionId: 1, body: "This is an answer from Postman" }, "userToken"),
    createRequest("Edit Answer (Owner)", "PUT", "/answers/{{createdAnswerId}}", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
    `, { body: "Updated answer body" }, "userToken"),
    createRequest("Delete Answer (Admin)", "DELETE", "/answers/{{createdAnswerId}}", `
      pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
    `, null, "adminToken")
  ]
};

collection.item.push(authFolder, questionsFolder, answersFolder);

fs.writeFileSync('postman_collection.json', JSON.stringify(collection, null, 2));
console.log('Successfully created postman_collection.json');

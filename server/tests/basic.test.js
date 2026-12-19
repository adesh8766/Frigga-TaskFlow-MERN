
const request = require("supertest");
const app = require("../app");

describe("TaskFlow Basic API Tests", () => {
  test("API should return running message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("TaskFlow API is running");
  });

  test("Unknown route should return 404", async () => {
    const response = await request(app).get("/unknown");

    expect(response.statusCode).toBe(404);
  });
});

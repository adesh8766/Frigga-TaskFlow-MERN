
require("dotenv").config();

const os = require("os");
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");

const User = require("../models/User");
const Task = require("../models/Task");

const TEST_DB =
  "mongodb://127.0.0.1:27017/FriggaTaskFlowTest";

let token;
let userId;

jest.setTimeout(30000);

// Connect to separate test database
beforeAll(async () => {
  await mongoose.connect(TEST_DB, {
    serverSelectionTimeoutMS: 20000,
    runtimeAdapters: {
      os,
    },
  });

  console.log("Test Database Connected Successfully");
});

// Create a fresh authenticated user before each test
beforeEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});

  const registerResponse = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

  if (registerResponse.statusCode !== 201) {
    throw new Error(
      `Registration failed: ${JSON.stringify(registerResponse.body)}`
    );
  }

  token = registerResponse.body.token;
  userId = registerResponse.body.user?.id;

  if (!token || !userId) {
    throw new Error("Token or user ID is missing");
  }
});

// Helper for authenticated requests
const authRequest = (method, url) => {
  return request(app)[method](url)
    .set("Authorization", `Bearer ${token}`);
};

// Close database connection after tests
afterAll(async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Task.deleteMany({});
      await User.deleteMany({});
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  } catch (error) {
    console.error("Test cleanup error:", error.message);
  }
});

describe("Task API Tests", () => {

  // Test 1: API health
  test("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "TaskFlow API is running"
    );
  });

  // Test 2: Create task
  test("POST /api/tasks should create a task", async () => {
    const response = await authRequest("post", "/api/tasks")
      .send({
        title: "Complete Assignment",
        description: "Build TaskFlow",
        status: "Pending",
        priority: "High",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    const createdTask =
      response.body.data || response.body.task;

    expect(createdTask.title).toBe("Complete Assignment");
  });

  // Test 3: Reject empty title
  test("POST /api/tasks should reject empty title", async () => {
    const response = await authRequest("post", "/api/tasks")
      .send({
        title: "",
        description: "Invalid task",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 4: Get tasks
  test("GET /api/tasks should return all tasks", async () => {
    await Task.create({
      title: "Test Task",
      description: "Testing GET API",
      user: userId,
    });

    const response = await authRequest("get", "/api/tasks");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const tasks =
      response.body.data || response.body.tasks;

    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe("Test Task");
  });

  // Test 5: Update task
  test("PUT /api/tasks/:id should update a task", async () => {
    const task = await Task.create({
      title: "Old Task",
      user: userId,
    });

    const response = await authRequest(
      "put",
      `/api/tasks/${task._id}`
    ).send({
      title: "Updated Task",
      status: "Completed",
    });

    expect(response.statusCode).toBe(200);

    const updatedTask =
      response.body.data || response.body.task;

    expect(updatedTask.title).toBe("Updated Task");
    expect(updatedTask.status).toBe("Completed");
  });

  // Test 6: Delete task
  test("DELETE /api/tasks/:id should delete a task", async () => {
    const task = await Task.create({
      title: "Task to Delete",
      user: userId,
    });

    const response = await authRequest(
      "delete",
      `/api/tasks/${task._id}`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedTask = await Task.findById(task._id);

    expect(deletedTask).toBeNull();
  });

  // Test 7: Invalid task ID
  test("PUT should reject an invalid task ID", async () => {
    const response = await authRequest(
      "put",
      "/api/tasks/12345"
    ).send({
      title: "Updated Task",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

});

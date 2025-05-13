import axios from "axios";
import dotenv from "dotenv";
import { afterEach, jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import MockAdapter from "axios-mock-adapter";
import User from "../../../models/userModel.js";
import express from "express";
import request from "supertest";
import mongoose from "mongoose";
import routes from "../../../routes/routes.js";
import { getAndSyncCanvasCoursesAndAssignments } from "../../canvasController.js";

const BASE_URL = process.env.CANVAS_BASE_URL;
let axiosMock;

beforeAll(() => {
  axiosMock = new MockAdapter(axios);
});

afterEach(() => {
  axiosMock.reset();
});

dotenv.config();

jest.mock("axios");

// Create Express server
const app = express();
app.use("/", routes);


describe("GET /api/canvas/check", () => {

  it("should return 200 and data if token is valid", async () => {
    // ARRANGE
    const mockCanvasData = [{ id: 1, name: "Test Account" }];
    axiosMock
      .onGet(`${BASE_URL}/api/v1/accounts`)
      .reply(200, mockCanvasData);

    // ACT
    const response = await request(app)
      .get("/api/canvas/check")
      .set("canvas-token", "validToken").send().expect(200);

    // ASSERT
    const dataFromApi = response.body;
    expect(dataFromApi).toBeTruthy();
    expect(dataFromApi[0].id).toBe(1);
    expect(dataFromApi[0].name).toBe("Test Account");
  });


  it("should return 401 if no token is provided", async () => {
    // ARRANGE
    axiosMock
      .onGet(`${BASE_URL}/api/v1/accounts`)
      .reply(401, "Not valid access");
    
    // ACT
    const response = await request(app)
      .get("/api/canvas/check")
      .set("canvas-token", null).send().expect(401);

    // ASSERT
    const dataFromApi = response.body;
    expect(dataFromApi).toBeTruthy();
    expect(dataFromApi.message).toBe("Access token check unsuccessful");
  });

  it("should handle errors from the Canvas API", async () => {
    // ARRANGE
    axiosMock
      .onGet(`${BASE_URL}/api/v1/accounts`)
      .reply(500, { message: "Internal Server Error" });
    
    // ACT
    const response = await request(app)
      .get("/api/canvas/check")
      .set("canvas-token", "validToken").send().expect(401);
    
      // ASSERT
    const dataFromApi = response.body;
    expect(dataFromApi).toBeTruthy();
    expect(dataFromApi.message).toBe("Access token check unsuccessful");
  });

});



const userWithNoTodoLists = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  username: "John",
  password: "2",
  todoLists: [],
};

const userWithTodoList = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  username: "Jenny",
  password: "2",
  todoLists: [{
    _id: "11815587",
    listName: "Softeng732",
    colour: "7fffff",
    type: "canvas",
    isViewing: true,
    position: 0,
    tasks: [
      {
        _id: "54652785",
        taskName: "Test 1",
        priority: "Medium",
        dueDate: new Date("2025-04-21T11:59:00.000+00:00"),
        completed: false,
        pointsPossible: "0",
        type: "canvas",
        subtasks: [],
      }
    ]
  }],
};

const users = [userWithNoTodoLists, userWithTodoList]
let mongod;


describe("getAndSyncCanvasCoursesAndAssignments", () => {
  let req, res
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const connectionString = mongod.getUri();
    await mongoose.connect(connectionString);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await User.insertMany(users);
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    req = {
      headers: {
        "canvas-token": "validToken", 
      },
      user: {
        id: "000000000000000000000002",
      }
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  })

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should return 200 and todolists generated from gotten Canvas courses and assignments when the user's todolists are empty", async () => {
    // ARRANGE
    axiosMock
    .onGet(`${BASE_URL}/api/v1/courses`)
    .reply(200, [
      { id: '11815587', course_code: 'Softeng732' },
    ]);

    axiosMock
    .onGet(`${BASE_URL}/api/v1/courses/11815587/assignments`)
    .reply(200, [
      { id: '54652785',
        name: 'Test 1',
        due_at: new Date("2025-04-21T11:59:00.000+00:00"),
        points_possible: 0,
        has_submitted_submissions: false, },
    ]);

    // ACT
    await getAndSyncCanvasCoursesAndAssignments(req, res);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const updatedUser = await User.findById("000000000000000000000002");
    expect(updatedUser.todoLists.map((list) => list.toObject())).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          listName: "Softeng732",
          type: "canvas",
          _id: "11815587",
          colour: "#7fffff",
          isViewing: true,
          position: 0,
          tasks: expect.arrayContaining([
            expect.objectContaining({
              _id: "54652785",
              taskName: "Test 1",
              dueDate: new Date("2025-04-21T11:59:00.000Z"),
              pointsPossible: "0",
              completed: false,
              type: "canvas",
              priority: "Medium",
              subtasks: []
            })
          ])
        })
      ])
    );
  })

  it("should return 200 and todolists updated from the changed gotten Canvas courses and assignments when the user's todolists contain already existing canvas courses", async () => {
    // ARRANGE
    req.user.id = "000000000000000000000003";
    axiosMock
    .onGet(`${BASE_URL}/api/v1/courses`)
    .reply(200, [
      { id: '11815587', course_code: 'Softeng732' },
    ]);

    axiosMock
    .onGet(`${BASE_URL}/api/v1/courses/11815587/assignments`)
    .reply(200, [
      { id: '54652785',
        name: 'Test 1',
        due_at: new Date("2025-04-21T11:59:00.000+00:00"),
        points_possible: 10,
        has_submitted_submissions: true, },
    ]);

    // ACT
    await getAndSyncCanvasCoursesAndAssignments(req, res);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          listName: "Softeng732",
          type: "canvas",
          tasks: expect.arrayContaining([
            expect.objectContaining({
              taskName: "Test 1",
              dueDate: new Date("2025-04-21T11:59:00.000Z"),
              completed: true,
              pointsPossible: "10",
            })
          ])
        })
      ])
    );
  })

  it("should return 500 if getting courses from canvas does not work", async () => {
    // ARRANGE
    axiosMock.onGet(`${BASE_URL}/api/v1/courses`).reply(500, { message: "Failed getting courses" });
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {}); // suppress console.error
  
    // ACT
    await getAndSyncCanvasCoursesAndAssignments(req, res);
  
    // ASSERT
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Failed to sync Canvas courses and assignments",
        error: expect.any(String), // or "Request failed with status code 500"
      })
    );
    expect(consoleErrorSpy).toHaveBeenCalled();
  
    consoleErrorSpy.mockRestore();
  })

  it("should return 500 if getting courses from canvas does not work", async () => {
    // ARRANGE
    axiosMock
    .onGet(`${BASE_URL}/api/v1/courses`)
    .reply(200, [
      { id: '11815587', course_code: 'Softeng732' },
    ]);

    axiosMock.onGet(`${BASE_URL}/api/v1/courses/11815587/assignments`).reply(500, { message: "Internal Server Error" });
  
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {}); // suppress console.error
  
    // ACT
    await getAndSyncCanvasCoursesAndAssignments(req, res);
  
    // ASSERT
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Failed to sync Canvas courses and assignments",
        error: expect.any(String), // or "Request failed with status code 500"
      })
    );
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  })
})


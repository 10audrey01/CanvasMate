import axios from "axios";
import dotenv from "dotenv";
import { afterEach, jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import MockAdapter from "axios-mock-adapter";
import User from "../../../models/userModel";
import mongoose from "mongoose";
import { registerUser, loginUser } from "../../userController";
import bcrypt from "bcrypt";

let axiosMock;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const connectionString = mongod.getUri();
  await mongoose.connect(connectionString);
  axiosMock = new MockAdapter(axios);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.resetModules();
  axiosMock.reset();
});

dotenv.config();

jest.mock("axios");

const userWithNoTodoLists = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  username: "John",
  password: "$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm",
  todoLists: [],
};
const userWithTodoList = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  username: "Jenny",
  password:
    "$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm",
  todoLists: [
    {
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
        },
      ],
    },
  ],
};

const users = [userWithNoTodoLists, userWithTodoList];
let mongod;

describe("registerUser", () => {
  let req, res;

  beforeEach(async () => {
    await User.deleteMany({});
    await User.insertMany(users);
    jest.spyOn(Math, "random").mockReturnValue(0.5);
    req = {
      headers: {
        "canvas-token": "validToken",
      },
      body: {
        username: "Jim",
        password: "password",
      },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    axiosMock.reset();
  });

  it("should return 201 and the user's username and id when no user exists in the database", async () => {
    // ACT
    await registerUser(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(201);
    const userResponse = res.json.mock.calls[0][0];

    expect(userResponse).toHaveProperty("username", "Jim");
    expect(userResponse._id).toBeInstanceOf(mongoose.Types.ObjectId);
    expect(mongoose.Types.ObjectId.isValid(userResponse._id)).toBe(true);

    const userInDb = await User.findOne({ username: "Jim" });
    expect(userInDb).not.toBeNull();

    const passwordMatches = await bcrypt.compare("password", userInDb.password);
    expect(passwordMatches).toBe(true);
  });

  it("should return 400 if the user already exists", async () => {
    // ARRANGE
    req.body.username = "John";

    // ACT
    await registerUser(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse.message).toBe("User already exists");
  });

  it("should return 400 if user creation fails", async () => {
    // ARRANGE
    req.body.username = "newuser";
    req.body.password = "password";

    // Mock User.findOne to return null (no existing user)
    jest.spyOn(User, "findOne").mockResolvedValue(null);

    // Mock bcrypt.hash to return a fake hashed password
    bcrypt.hash = jest.fn().mockResolvedValue("hashedpassword");

    // Mock User.create to simulate failure (returning null)
    User.create = jest.fn().mockResolvedValue(null);

    // ACT
    await registerUser(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse.message).toBe("User not created");
  });
});

describe("loginUser", () => {
  let req, res, next;

  beforeEach(async () => {
    await User.deleteMany({});
    await User.insertMany(users);
    req = {
      headers: {
        "canvas-token": "validToken",
      },
      body: {
        username: "John",
        password: "2",
      },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    axiosMock.reset();
  });

  it("should return 200 and the user's details if username and password are correct", async () => {
    // ACT
    await loginUser(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse._id).toBeInstanceOf(mongoose.Types.ObjectId);
    expect(mongoose.Types.ObjectId.isValid(jsonResponse._id)).toBe(true);
    expect(jsonResponse).toHaveProperty("username", "John");
    expect(jsonResponse).toHaveProperty("token");
    expect(typeof jsonResponse.token).toBe("string");
  });

  it("should return 401 if the user does not exist", async () => {
    // ARRANGE
    await User.deleteMany({});

    // ACT
    await loginUser(req, res, next);

    //ASSERT
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid username or password",
    });
  });

  it("should return 401 if the password is incorrect", async () => {
    // Set up a user with a different password
    await User.deleteMany({});

    req.body.password = "wrongPassword";

    await loginUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid username or password",
    });
  });
});

import axios from "axios";
import dotenv from "dotenv";
import { afterEach, jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import MockAdapter from "axios-mock-adapter";
import User from "../../../models/userModel";
import mongoose from "mongoose";
import { getTodoLists, editTodoList, deleteTodoList, addTaskToTodoList } from "../../userController";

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
  password: "$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm",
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

describe("getTodoLists", () => {
  let req, res, next;

  beforeEach(async () => {
    await User.deleteMany({});
    const insertedUsers = await User.insertMany(users); 

    req = {
      user: {
        id: insertedUsers[1]._id,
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
  });

  it("should return 200 and the user's todo lists", async () => {
    // ACT
    await getTodoLists(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse).toHaveProperty("id", req.user.id);
    expect(jsonResponse).toHaveProperty("username", users[1].username);
    expect(jsonResponse).toHaveProperty("todoLists");
    expect(jsonResponse.todoLists).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          listName: "Softeng732",
          type: "canvas",
          tasks: expect.arrayContaining([
            expect.objectContaining({
              taskName: "Test 1",
              dueDate: new Date("2025-04-21T11:59:00.000Z"),
              completed: false,
              pointsPossible: "0", 
            })
          ])
        })
      ])
    );
  });

  it("should return 200 even if the user has no todo lists", async () => {
    // ARRANGE
    await User.findByIdAndUpdate(req.user.id, { todoLists: [] });

    // ACT
    await getTodoLists(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse).toHaveProperty("todoLists");
    expect(jsonResponse.todoLists).toEqual([]);
  });
});

describe("addTaskToTodoList", () => {
  let req, res, next, insertedUsers;

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users); 

    req = {
      user: {
        id: insertedUsers[1]._id,
      },
      body: {
        listId: insertedUsers[1].todoLists[0]._id, 
        task: {
          taskName: "New Task",
          dueDate: new Date("2025-04-21T11:59:00.000Z"),
          pointsPossible: "10",
          completed: false,
          type: "canvas"
        },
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
  });

  it("should return 200 and add a task to the todo list", async () => {
    // ACT
    await addTaskToTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonResponse = res.json.mock.calls[0][0];
    expect(jsonResponse.message).toBe("Task added to todo list");
    expect(jsonResponse.updatedList.tasks).toHaveLength(2); 
    expect(jsonResponse.updatedList.tasks[1].taskName).toBe("New Task");
  });

  it("should return 400 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId(); 

    // ACT
    await addTaskToTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {}; 

    // ACT
    await addTaskToTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

describe("editTodoList", () => {
  let req, res, next, insertedUsers;

  const mockUpdatedFields = {
    title: "Updated Title",
    description: "Updated Description",
  };

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users); 

    req = {
      user: {
        id: insertedUsers[1]._id,
      },
      body: {
        listId: insertedUsers[1].todoLists[0]._id,
        updatedFields: mockUpdatedFields,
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
  });

  it("should return 200 and update the todo list", async () => {
    // ACT
    await editTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("TodoList updated");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === req.body.listId.toString()
    );
    expect(updatedList.title).toBe(mockUpdatedFields.title);
    expect(updatedList.description).toBe(mockUpdatedFields.description);
  });

  it("should return 404 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId();

    // ACT
    await editTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {};

    // ACT
    await editTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

describe("deleteTodoList", () => {
  let req, res, next, insertedUsers;

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users);

    req = {
      user: {
        id: insertedUsers[1]._id,
      },
      body: {
        listId: insertedUsers[1].todoLists[0]._id,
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
  });

  it("should return 200 and remove the todo list", async () => {
    // ACT
    await deleteTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const response = res.json.mock.calls[0][0];

    expect(response.message).toBe("Todo List removed");
    expect(response.todoLists).toHaveLength(0); 
  });

  it("should return 400 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId(); 

    // ACT
    await deleteTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {}; 

    // ACT
    await deleteTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});
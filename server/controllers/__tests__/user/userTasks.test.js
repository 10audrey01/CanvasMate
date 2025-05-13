import axios from "axios";
import dotenv from "dotenv";
import { afterEach, jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import MockAdapter from "axios-mock-adapter";
import User from "../../../models/userModel";
import mongoose from "mongoose";
import {
  addTaskToTodoList,
  editTaskInTodoList,
  deleteTaskInTodoList,
} from "../../userController";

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

describe("addTaskToTodoList", () => {
  let req, res, next, insertedUsers;

  const mockTask = {
    taskName: "New Task",
    completed: false,
    dueDate: new Date().toISOString(),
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
        task: mockTask,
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

  it("should return 200 and add the task to the todo list", async () => {
    // ACT
    await addTaskToTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("Task added to todo list");
    console.log("updated list", response.updatedList);
    const addedTask = response.updatedList.tasks.find(
      (task) => task.taskName === mockTask.taskName
    );
    console.log("the added task", addedTask);
    expect(addedTask).toBeDefined();
    expect(addedTask.completed).toBe(mockTask.completed);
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

describe("editTaskInTodoList", () => {
  let req, res, next, insertedUsers;
  let originalTaskId, listId;

  const mockUpdatedFields = {
    taskName: "Updated Task Name",
    completed: true,
  };

  beforeEach(async () => {
    await User.deleteMany({});
    // Insert users with todo lists; assuming `users` includes at least one todo list with at least one task
    insertedUsers = await User.insertMany(users);

    const user = insertedUsers[1];
    const todoList = user.todoLists[0];
    const task = todoList.tasks[0];

    originalTaskId = task._id;
    listId = todoList._id;

    req = {
      user: {
        id: user._id,
      },
      body: {
        listId: listId,
        taskId: originalTaskId,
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

  it("should return 200 and update the task in the todo list", async () => {
    // ACT
    await editTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);
    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("Task updated");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === req.body.listId.toString()
    );

    const updatedTask = updatedList.tasks.find(
      (task) => task._id.toString() === req.body.taskId.toString()
    );

    expect(updatedTask).toBeDefined();
    expect(updatedTask.taskName).toBe(mockUpdatedFields.taskName);
    expect(updatedTask.completed).toBe(mockUpdatedFields.completed);
  });

  it("should return 404 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId();

    // ACT
    await editTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 404 if the task is not found", async () => {
    // ARRANGE
    req.body.taskId = new mongoose.Types.ObjectId();

    // ACT
    await editTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Task not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {}; 

    // ACT
    await editTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

describe("deleteTaskInTodoList", () => {
  let req, res, next, insertedUsers;
  let taskId, listId;

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users);

    const user = insertedUsers[1];
    const todoList = user.todoLists[0];
    const task = todoList.tasks[0];

    listId = todoList._id;
    taskId = task._id;

    req = {
      user: {
        id: user._id,
      },
      body: {
        listId: listId,
        taskId: taskId,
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

  it("should return 200 and delete the task from the todo list", async () => {
    // ACT
    await deleteTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("Task removed");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === listId.toString()
    );

    const deletedTask = updatedList.tasks.find(
      (task) => task._id.toString() === taskId.toString()
    );

    expect(deletedTask).toBeUndefined(); 
  });

  it("should return 400 if the todo list is not found", async () => {
    // ARRRANGE
    req.body.listId = new mongoose.Types.ObjectId(); 

    // ACT
    await deleteTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRAMGE
    req.body = {}; 

    // ACT
    await deleteTaskInTodoList(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "List id or task is required",
    });
  });
});

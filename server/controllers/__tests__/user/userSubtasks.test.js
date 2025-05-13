import axios from "axios";
import dotenv from "dotenv";
import { afterEach, jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import MockAdapter from "axios-mock-adapter";
import User from "../../../models/userModel";
import mongoose from "mongoose";
import {
  addSubtaskToTask,
  editSubtask,
  deleteSubtask,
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
          subtasks: [
            {
              _id: new mongoose.Types.ObjectId("000000000000000000000012"),
              name: "Work on Test 1",
              priority: "Medium",
              completed: false,
              dueDate: new Date("2025-04-22T11:59:00.000+00:00"),
              description: "Complete task 1",
            },
          ],
        },
      ],
    },
  ],
};
const users = [userWithNoTodoLists, userWithTodoList];
let mongod;

describe("addSubtaskToTask", () => {
  let req, res, next, insertedUsers;

  const mockSubtask = {
    _id: new mongoose.Types.ObjectId(),
    name: "Finish diagrams",
    priority: "High",
    completed: false,
    dueDate: new Date().toISOString(),
    description: "Create UML diagrams",
  };

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users);

    const user = insertedUsers[1];
    const todoListId = user.todoLists[0]._id;
    const taskId = user.todoLists[0].tasks[0]._id;

    req = {
      user: {
        id: user._id,
      },
      body: {
        listId: todoListId,
        taskId: taskId,
        subtask: mockSubtask,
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

  it("should return 200 and add the subtask to the task", async () => {
    // ACT
    await addSubtaskToTask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("subtask added to Task");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === req.body.listId.toString()
    );
    const updatedTask = updatedList.tasks.find(
      (task) => task._id.toString() === req.body.taskId.toString()
    );

    const addedSubtask = updatedTask.subtasks.find(
      (subtask) => subtask.name === mockSubtask.name
    );

    expect(addedSubtask).toBeDefined();
    expect(addedSubtask.description).toBe(mockSubtask.description);
    expect(addedSubtask.completed).toBe(mockSubtask.completed);
  });

  it("should return 400 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId();

    // ACT
    await addSubtaskToTask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 404 if the task is not found", async () => {
    // ARRANGE
    req.body.taskId = new mongoose.Types.ObjectId();

    // ACT
    await addSubtaskToTask(req, res, next);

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
    await addSubtaskToTask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

describe("editSubtask", () => {
  let req, res, next, insertedUsers;
  const existingSubtaskId = new mongoose.Types.ObjectId(
    "000000000000000000000012"
  );

  const updatedFields = {
    name: "Updated Subtask Name",
    completed: true,
    description: "Updated description",
  };

  beforeEach(async () => {
    await User.deleteMany({});
    insertedUsers = await User.insertMany(users);

    const user = insertedUsers[1];
    const todoListId = user.todoLists[0]._id;
    const taskId = user.todoLists[0].tasks[0]._id;

    req = {
      user: {
        id: user._id,
      },
      body: {
        listId: todoListId,
        taskId: taskId,
        subtaskId: existingSubtaskId,
        updatedFields: updatedFields,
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

  it("should return 200 and update the subtask", async () => {
    // ACT
    await editSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("Subtask updated");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === req.body.listId.toString()
    );
    const updatedTask = updatedList.tasks.find(
      (task) => task._id.toString() === req.body.taskId.toString()
    );
    const updatedSubtask = updatedTask.subtasks.find(
      (subtask) => subtask._id.toString() === existingSubtaskId.toString()
    );

    expect(updatedSubtask).toBeDefined();
    expect(updatedSubtask.name).toBe(updatedFields.name);
    expect(updatedSubtask.description).toBe(updatedFields.description);
    expect(updatedSubtask.completed).toBe(true);
  });

  it("should return 404 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId();

    // ACT
    await editSubtask(req, res, next);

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
    await editSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Task not found",
    });
  });

  it("should return 404 if the subtask is not found", async () => {
    // ARRANGE
    req.body.subtaskId = new mongoose.Types.ObjectId();

    // ACT
    await editSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Subtask not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {};

    // ACT
    await editSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

describe("deleteSubtask", () => {
  let req, res, next, insertedUsers;

  beforeEach(async () => {
    await User.deleteMany({});

    insertedUsers = await User.insertMany(users);

    const user = insertedUsers[1];
    const todoListId = user.todoLists[0]._id;
    const taskId = user.todoLists[0].tasks[0]._id;
    const subtaskId = user.todoLists[0].tasks[0].subtasks[0]._id;

    req = {
      user: {
        id: user._id,
      },
      body: {
        listId: todoListId,
        taskId: taskId,
        subtaskId: subtaskId,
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

  it("should return 200 and delete the subtask from the task", async () => {
    // ACT
    await deleteSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(200);

    const response = res.json.mock.calls[0][0];
    expect(response.message).toBe("subtask removed");

    const updatedList = response.todoLists.find(
      (list) => list._id.toString() === req.body.listId.toString()
    );
    const updatedTask = updatedList.tasks.find(
      (task) => task._id.toString() === req.body.taskId.toString()
    );

    const deletedSubtask = updatedTask.subtasks.find(
      (subtask) => subtask._id.toString() === req.body.subtaskId.toString()
    );

    expect(deletedSubtask).toBeUndefined();
  });

  it("should return 400 if the todo list is not found", async () => {
    // ARRANGE
    req.body.listId = new mongoose.Types.ObjectId();

    // ACT
    await deleteSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Todo list not found",
    });
  });

  it("should return 404 if the task is not found", async () => {
    // ARRANGE
    req.body.taskId = new mongoose.Types.ObjectId();

    // ACT
    await deleteSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Task not found",
    });
  });

  it("should return 404 if the subtask is not found", async () => {
    // ARRANGE
    req.body.subtaskId = new mongoose.Types.ObjectId();

    // ACT
    await deleteSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Subtask not found",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    // ARRANGE
    req.body = {};

    // ACT
    await deleteSubtask(req, res, next);

    // ASSERT
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "listId is required",
    });
  });
});

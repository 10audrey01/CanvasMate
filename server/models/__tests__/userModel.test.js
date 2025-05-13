import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "../userModel";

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

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();

  const connectionString = mongod.getUri();
  await mongoose.connect(connectionString);
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  const coll = await mongoose.connection.db.createCollection("users");
  await coll.insertMany(users);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

it("gets users", async () => {
  // ACT
  const usersFromDb = await User.find();
  
  // ASSERT
  expect(usersFromDb).toBeTruthy();
  expect(usersFromDb.length).toBe(2);
  expect(usersFromDb[0].username).toBe("John");
  expect(usersFromDb[0].password).toBe("$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm");
  expect(usersFromDb[0].todoLists).toEqual(expect.arrayContaining([]));

  expect(usersFromDb[1].username).toBe("Jenny");
  expect(usersFromDb[1].password).toBe("$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm$2b$10$j0e7oFWV4gA1sr4ketkOpO/wi5WiKUo1Vmy2ai9bYVXGphqvsW5Wm");
  expect(usersFromDb[1].todoLists).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        _id: "11815587",
        listName: "Softeng732",
        colour: "7fffff",
        type: "canvas",
        isViewing: true,
        position: 0,
        tasks: expect.arrayContaining([
          expect.objectContaining({
            _id: "54652785",
            taskName: "Test 1",
            priority: "Medium",
            dueDate: new Date("2025-04-21T11:59:00.000+00:00"),
            completed: false,
            pointsPossible: "0",
            type: "canvas",
            subtasks: expect.arrayContaining([
              expect.objectContaining({
                _id: new mongoose.Types.ObjectId("000000000000000000000012"),
                name: "Work on Test 1",
                priority: "Medium",
                completed: false,
                dueDate: new Date("2025-04-22T11:59:00.000+00:00"),
                description: "Complete task 1",
              }),
            ]),
          }),
        ]),
      }),
    ])
  );
});

it("gets a single user", async () => {
  // ACT
  const user = await User.findById("000000000000000000000003");
  
  // ASSERT
  expect(user).toBeTruthy();
  expect(user.todoLists.length).toBe(1);
  expect(user.todoLists[0].listName).toBe("Softeng732");
  expect(user.todoLists[0].tasks.length).toBe(1);
});

it("adds a user without crashing", async () => {
  // ARRANGE
  const userData = {
    username: "Tim",
    password: "$2b$10$j0e7oFWV4gA1sr4ketkO",
    todoLists: [
      {
        listName: "Softeng754",
        colour: "7fffff",
        type: "canvas",
        isViewing: true,
        position: 0,
        tasks: [],
      },
    ],
  };

  // ACT
  const user = new User(userData); 
  await user.save(); 

  // ASSERT
  const fromDb = await User.findById(user._id); 
  expect(fromDb).toBeTruthy();
  expect(fromDb.todoLists.length).toBe(1);
  expect(fromDb.todoLists[0].listName).toBe("Softeng754");
  expect(fromDb.todoLists[0].tasks.length).toBe(0);
});

it("should enforce required listName in todoList", async () => {
  // ARRANGE
  const user = new User({
    username: "Alice",
    password: "securepassword",
    todoLists: [
      {
        colour: "ffcc00",
      },
    ],
  });

  // ACT
  let err;
  try {
    await user.save();
  } catch (e) {
    err = e;
  }

  // ASSERT
  expect(err).toBeDefined();
  expect(err.errors["todoLists.0.listName"]).toBeDefined();
});

it("should apply default values for booleans and enums", async () => {
  // ARRANGE
  const user = new User({
    username: "Bob",
    password: "anotherpass",
    todoLists: [
      {
        listName: "My List",
        colour: "ff0000",
        tasks: [{ taskName: "New Task" }],
      },
    ],
  });

  // ACT
  const saved = await user.save();

  // ASSERT
  const list = saved.todoLists[0];
  const task = list.tasks[0];

  expect(list.type).toBe("custom");
  expect(list.isViewing).toBe(true);
  expect(task.priority).toBe("Medium");
  expect(task.completed).toBe(false);
});

it("should generate a default _id for subtask if not provided", async () => {
  // ARRANGE
  const user = new User({
    username: "testuser",
    password: "securepassword",
    todoLists: [
      {
        listName: "Test List",
        colour: "abcdef",
        type: "custom",
        tasks: [
          {
            taskName: "Test Task",
            type: "custom",
            subtasks: [
              {
                name: "Test Subtask",
              },
            ],
          },
        ],
      },
    ],
  });

  // ACT
  await user.save();

  // ASSERT
  const fromDb = await User.findById(user._id); 

  const subtaskId =
  fromDb.todoLists[0].tasks[0].subtasks[0]._id;

  expect(subtaskId).toBeDefined();
  expect(mongoose.Types.ObjectId.isValid(subtaskId)).toBe(true);
});


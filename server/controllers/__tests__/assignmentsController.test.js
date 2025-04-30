import { getAssignments } from "../assignmentController.js";
import axios from "axios";
import dotenv from "dotenv";
import { jest } from "@jest/globals";
import MockAdapter from "axios-mock-adapter";

const TEST_COURSE_ID = 123;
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

describe("getAssignments", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {
        authorization: "Bearer validToken",
      },
      params: {
        courseId: TEST_COURSE_ID,
      },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  it("should return assignments when a valid token is provided", async () => {
    const mockAssignments = [
      { id: 1, name: "Assignment 1" },
      { id: 2, name: "Assignment 2" },
    ];

    axiosMock
      .onGet(`${BASE_URL}/api/v1/courses/${TEST_COURSE_ID}/assignments`)
      .reply(200, mockAssignments);

    await getAssignments(req, res, next);

    expect(axiosMock.history.get[0].url).toEqual(
      `${BASE_URL}/api/v1/courses/${TEST_COURSE_ID}/assignments`
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mockAssignments);
  });

  it("should return 401 if no authorization header is provided", async () => {
    req.headers.authorization = null;

    await getAssignments(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid token",
    });
  });

  it("should return 401 if the authorization header is invalid", async () => {
    req.headers.authorization = "InvalidToken";

    await getAssignments(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid token",
    });
  });

  it("should handle errors from the Canvas API", async () => {
    const errorMessage = "Internal Server Error";

    axiosMock
      .onGet(`${BASE_URL}/api/v1/courses/${TEST_COURSE_ID}/assignments`)
      .reply(500, { message: errorMessage });

    await getAssignments(req, res, next);

    expect(next).toHaveBeenCalledWith(
      new Error("Request failed with status code 500")
    );
  });
});

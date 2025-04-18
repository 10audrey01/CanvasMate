import { getCourses } from "../courseController.js";
import axios from "axios";
import dotenv from "dotenv";
import { jest } from "@jest/globals";
import MockAdapter from "axios-mock-adapter";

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

describe("getCourses", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {
        authorization: "Bearer validToken",
      },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  it("should return courses when a valid token is provided", async () => {
    const mockCourses = [
      { id: 1, name: "Course 1" },
      { id: 2, name: "Course 2" },
    ];
    axiosMock.onGet(`${BASE_URL}/api/v1/courses`).reply(200, mockCourses);

    await getCourses(req, res, next);

    expect(axiosMock.history.get[0].url).toEqual(`${BASE_URL}/api/v1/courses`);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mockCourses);
  });

  it("should return 401 if no authorization header is provided", async () => {
    req.headers.authorization = null;

    await getCourses(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid token",
    });
  });

  it("should return 401 if the authorization header is invalid", async () => {
    req.headers.authorization = "InvalidToken";

    await getCourses(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid token",
    });
  });

  it("should handle errors from the Canvas API", async () => {
    const errorMessage = "Internal Server Error";

    axiosMock
      .onGet(`${BASE_URL}/api/v1/courses`)
      .reply(500, { message: errorMessage });

    await getCourses(req, res, next);

    expect(next).toHaveBeenCalledWith(
      new Error("Request failed with status code 500")
    );
  });
});

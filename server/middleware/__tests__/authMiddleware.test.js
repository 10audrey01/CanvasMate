import protect from "../authMiddleware.js";
import jwt from "jsonwebtoken";
import User from "../../models/userModel.js";
import dotenv from "dotenv";
import { jest } from "@jest/globals";

dotenv.config();

jest.mock("../../models/userModel.js");
User.findById = jest.fn();

describe.only("protect middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
    };

    next = jest.fn();

    jest.restoreAllMocks();
    jest.resetAllMocks()
  });

  it("should attach user to req if token is valid", async () => {
    // ARRANGE
    const mockUser = { id: "123", username: "testuser" };
    const mockToken = "validtoken";
    req.headers.authorization = `Bearer ${mockToken}`;

    const verifySpy = jest.spyOn(jwt, "verify").mockReturnValue({ id: "123" });
    User.findById.mockReturnValue({
      select: jest.fn().mockReturnValue(mockUser),
    });

    // ACT
    await protect(req, res, next);

    // ARRANGE
    expect(verifySpy).toHaveBeenCalledWith(mockToken, process.env.JWT_SECRET);
    expect(User.findById).toHaveBeenCalledWith("123");
    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalled();

  });

  it("should return error if token is invalid", async () => {
    // ARRANGE
    const mockToken = "invalidtoken";
    req.headers.authorization = `Bearer ${mockToken}`;

    const verifySpy = jest.spyOn(jwt, "verify").mockImplementation(() => {
      throw new jwt.JsonWebTokenError("Invalid token");
    });

    try {
    // ACT AND ASSERT
      await protect(req, res, next);
    } catch (error) {
      expect(error.message).toBe("Not authorized, token failed");
    }
    expect(verifySpy).toHaveBeenCalledWith(mockToken, process.env.JWT_SECRET);
    expect(res.status).toHaveBeenCalledWith(401);

  });

  it("should return error if no authorization header is provided", async () => {
    // ARRANGE
    req.headers = {}; 
  
    // ACT AND ASSERT
    try {
      await protect(req, res, next);
    } catch (error) {
      expect(error.message).toBe("Not authorized, no token");
    }
  
    expect(res.status).toHaveBeenCalledWith(401);
    expect(User.findById).not.toHaveBeenCalled();
  });

  it("should return error if user is not found", async () => {
    // ARRANGE
    const mockToken = "validtoken";
    req.headers.authorization = `Bearer ${mockToken}`;

    const verifySpy = jest.spyOn(jwt, "verify").mockReturnValue({ id: "123" });
    User.findById.mockResolvedValue(null);

    // ACT AND ASSERT
    try {
      await protect(req, res, next);
    } catch (error) {
      expect(error.message).toBe("Not authorized, user not found");
    }

    expect(res.status).toHaveBeenCalledWith(401);
    expect(verifySpy).toHaveBeenCalledWith(mockToken, process.env.JWT_SECRET);
    expect(User.findById).toHaveBeenCalledWith("123");
  });
});

"use client";
import { useState } from "react";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// Custom hook to handle user login
export const useLogin = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Function to log in a user
  const login = async (username, password, canvasToken, dispatch) => {
    setIsLoading(true);
    setError(null);

    // Send a POST request to the server with the username and password
    const response = await fetch(`${API_BASE_URL}/api/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.message);
      setIsLoading(false);
      return false;
    } else {
      try {
        await axios.get(`${API_BASE_URL}/api/canvas/check`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
            "Canvas-Token": canvasToken,
          },
        });
      } catch {
        setError("Access token check unsuccessful");
        setIsLoading(false);
        return false;
      }

      console.log("CHECK SUCCESSFUL");

      await axios.get(`${API_BASE_URL}/api/users/canvas/sync`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
          "Canvas-Token": canvasToken,
        },
      });
      const userWithCanvasToken = { ...data, canvasToken };

      // Save the user object (including canvasToken) to localStorage
      localStorage.setItem("user", JSON.stringify(userWithCanvasToken));

      // Dispatch the user data (including canvasToken) to the authContext
      // So AuthContext will look like this after a successful login:
      // AuthContext state
      // {
      //   user: {
      //     _id: "id of user in database",
      //     username: "John",
      //     jwtToken: "generated jwt token sent from server",
      //     canvasToken: "user inputted token"
      //   }
      // }
      dispatch({ type: "LOGIN", payload: userWithCanvasToken });

      setIsLoading(false);
      return true;
    }
  };
  return { login, isLoading, setIsLoading, error };
};

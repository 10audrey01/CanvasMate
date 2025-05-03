"use client";
import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// Custom hook to handle user registration
export const useRegister = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

    // Function to register a new user
  const register = async (username, password) => {
    setIsLoading(true);
    setError(null);

    const response = await fetch(`${API_BASE_URL}/api/users/register`, {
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
    } 

    setIsLoading(false);
    return true;
  };
    return { register, isLoading, error };
};

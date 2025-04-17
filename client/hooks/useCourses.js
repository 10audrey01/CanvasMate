import axios from "axios";
import { useState } from "react";

// This hook manages the state of todos and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useCourses() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchCourses() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_BASE_URL}/api/courses`);
      setCourses(response.data);
      setIsLoading(false);
    } catch (err) {
      setError(err);
      setIsLoading(false);
      console.error("Error fetching courses:", err);
    }
  }

  return {
    courses,
    isLoading,
    error,
    fetchCourses,
  };
}

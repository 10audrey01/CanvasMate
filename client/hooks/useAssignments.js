import axios from "axios";
import { useState } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This hook manages the state of todos and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useCourses() {
  const [assignmentsByCourse, setAssignmentsByCourse] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuthContext();

  async function fetchAssignments(courseId) {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/assignments/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${user.canvasToken}`,
          },
        }
      );
      setAssignmentsByCourse((prev) => ({
        ...prev,
        [courseId]: response.data,
      }));
      setIsLoading(false);
    } catch (err) {
      setError(err);
      setIsLoading(false);
      console.error("Error fetching assignments:", err);
    }
  }

  return {
    assignmentsByCourse,
    isLoading,
    error,
    fetchAssignments,
  };
}

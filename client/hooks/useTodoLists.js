import axios from "axios";
import { useEffect, useState } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This hook manages the state of custom todo lists and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useCourses() {
  const [todoLists, setTodoLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuthContext();

  async function fetchTodoLists() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_BASE_URL}/api/users/todoLists`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      setTodoLists(response.data.todoLists);
      setIsLoading(false);
    } catch (err) {
      setError(err);
      setIsLoading(false);
      console.error("Error fetching courses:", err);
    }
  }

  async function addTodoList(listName) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/users/todoLists`,
        { listName },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      // Add the new list to state
      setTodoLists(prev => [...prev, { listName, tasks: [] }]);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }


  useEffect(() => {
    if (user) {
      fetchTodoLists();
    }
  }, [user]);

  return {
    todoLists,
    isLoading,
    error,
    fetchTodoLists,
    addTodoList,
  };
}

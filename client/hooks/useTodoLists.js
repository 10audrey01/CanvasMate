"use client";
import axios from "axios";
import { useEffect, useState } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This hook manages the state of custom todo lists and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useTodoLists() {
  const [todoLists, setTodoLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuthContext();

  async function fetchTodoLists() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/users/canvas/sync`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Canvas-Token": user.canvasToken,
          },
        }
      );

      setTodoLists(response.data);
      setIsLoading(false);
      return true
    } catch (err) {
      console.log(err)
      const response = await axios.get(
        `${API_BASE_URL}/api/users/todoLists`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Canvas-Token": user.canvasToken,
          },
        }
      );

      setTodoLists(response.data.todoLists);
      setIsLoading(false);
      return false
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

      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function editTodoList(listId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists`,
        {
          listId,
          updatedFields,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      if (!("position" in updatedFields)) {
        setTodoLists(response.data.todoLists);
      }
    } catch (err) {
      console.error("Error updating list:", err);
      setError(err);
    }
  }

  async function deleteTodoList(listId) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/users/todoLists`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          data: { listId },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error deleting todo list:", err);
      setError(err);
    }
  }

  async function addTask(listId, task) {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/users/todoLists`,
        { listId, task },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update the todo list with the new task
      const updatedList = response.data.updatedList;
      setTodoLists((prevLists) =>
        prevLists.map((list) =>
          list._id === updatedList._id
            ? { ...list, tasks: updatedList.tasks }
            : list
        )
      );
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function editTask(listId, taskId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists/tasks`,
        {
          listId,
          taskId,
          updatedFields,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error updating task:", err);
      setError(err);
    }
  }

  async function deleteTask(listId, taskId) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/users/todoLists/tasks`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          data: { listId, taskId },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error deleting task:", err);
      setError(err);
    }
  }

  async function addSubtaskToTask(listId, taskId, subtask) {
    try {
      console.log("Payload for addSubtaskToTask:", {
        listId,
        taskId,
        subtask: {
          ...subtask,
        },
      });
      const response = await axios.put(
        `${API_BASE_URL}/api/users/todoLists/tasks`,
        {
          listId,
          taskId,
          subtask: {
            ...subtask,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function editSubtask(listId, taskId, subtaskId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists/tasks/subtasks`,
        {
          listId,
          taskId,
          subtaskId,
          updatedFields: {
            ...updatedFields,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error updating task:", err);
      setError(err);
    }
  }

  async function deleteSubtask(listId, taskId, subtaskId) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/users/todoLists/tasks/subtasks`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          data: { listId, taskId, subtaskId },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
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
    editTodoList,
    deleteTodoList,
    addTask,
    editTask,
    deleteTask,
    addSubtaskToTask,
    editSubtask,
    deleteSubtask,
  };
}

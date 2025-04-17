"use client";

import { useEffect } from "react";
import useCourses from "@/hooks/useCourses.js"; // Adjust the import path as needed

import Task from "./Task";

export default function TaskList({ name, tasks, isLoadingTasks }) {
  const { fetchCourses } = useCourses(); // Custom hook to fetch courses
  // Fetch courses when the component mounts
  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <div className="bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-center text-white min-w-80 w-[100%] h-[70vh]">
      <h2 className="text-2xl font-light mt-2 mb-4">{name}</h2>
      {isLoadingTasks ? (
        /* TODO: Add loading animation */
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks</p>
      ) : (
        tasks.map((task) => <Task key={task.id} task={task} />)
      )}
    </div>
  );
}

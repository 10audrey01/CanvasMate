"use client";

import { useEffect } from "react";
import useCourses from "@/hooks/useCourses.js";
import { ClipLoader } from "react-spinners";

import Task from "./CanvasTask";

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
        <div className="flex h-[75%] items-center justify-center">
          <ClipLoader className="flex" color="#ffffff" size={30} />
        </div>
      ) : tasks.length === 0 ? (
        <p>No tasks</p>
      ) : (
        tasks.map((task) => <Task key={task.id} task={task} />)
      )}
    </div>
  );
}

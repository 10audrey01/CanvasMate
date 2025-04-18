"use client";

import { useEffect, useState } from "react";
import useCourses from "@/hooks/useCourses.js";
import { ClipLoader } from "react-spinners";
import { CirclePlus } from "lucide-react";

import Task from "./CanvasTask";
import TaskModal from "./TaskModal";

export default function TaskList({ name, tasks, isLoadingTasks }) {
  const { fetchCourses } = useCourses();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const openModal = () => setIsTaskModalOpen(true);
  const closeModal = () => setIsTaskModalOpen(false);

  // Fetch courses when the component mounts
  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <div>
      <div className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-center text-white min-w-80 w-[100%] h-[70vh]">
        <h2 className="text-2xl font-bold mt-2 mb-6">{name}</h2>
        {isLoadingTasks ? (
          <div className="flex h-[75%] items-center justify-center">
            <ClipLoader className="flex" color="#ffffff" size={30} />
          </div>
        ) : tasks.length === 0 ? (
          <p>No tasks!</p>
        ) : (
          tasks.map((task) => <Task key={task.id} task={task} />)
        )}
        <div className="absolute bottom-0 right-0 flex justify-center m-5">
          <button
            className="hover:bg-white/20 text-white font-bold rounded-full flex items-center cursor-pointer"
            onClick={openModal}
          >
            <CirclePlus size={32} />
          </button>
        </div>
      </div>
      <TaskModal isOpen={isTaskModalOpen} closeModal={closeModal} />
    </div>
  );
}

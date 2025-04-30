"use client";

import { useEffect, useState } from "react";
import useCourses from "@/hooks/useCourses.js";
import { ClipLoader } from "react-spinners";
import { CirclePlus } from "lucide-react";
import { useTodoListsContext } from "@/contexts/TodoListContext";

import CanvasTask from "./CanvasTask";
import UserTask from "./UserTask";
import TaskModal from "./TaskModal";

export default function TaskList({ name, tasks, isLoadingTasks, type }) {
  const { fetchCourses } = useCourses();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const {editTask} = useTodoListsContext();

  const openModal = () => setIsTaskModalOpen(true);
  const closeModal = () => setIsTaskModalOpen(false);

  // Update the task list so that when a task is toggled, it updates its completed status in the database
  const handleToggleTask = async (task, isCompleted) => {
    try {
      await editTask(name, task._id, { completed: isCompleted });
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  }

  const handleAddTask = async () => {
    if (!taskName.trim()) return;
  
    const newTask = {
      taskName: taskName,
      priority: priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
    };
  
    try {
      await addTaskToTodoList(listName, newTask); // listName must be available in this scope
      await fetchTodoLists();
      // Reset form and close modal
      setTaskName("");
      setPriority("medium");
      setDueDate(null);
      closeModal();
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  };

  return (
    <div>
      <div className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-center text-white min-w-80 w-[100%] h-[70vh] overflow-hidden">
        <h2 className="text-2xl font-bold mt-2 mb-6">{name}</h2>
        {isLoadingTasks ? (
          <div className="flex h-[75%] items-center justify-center">
            <ClipLoader className="flex" color="#ffffff" size={30} />
          </div>
        ) : tasks.length === 0 ? (
          <p>No tasks!</p>
        ) : (
          <div className="overflow-y-auto h-full pb-12 custom-scrollbar" >
            {type === "course"
              ? tasks.map((task, index) => <CanvasTask key={task.id || index} task={task} />)
              : tasks.map((task, index) => <UserTask key={task._id || index} task={task} onToggle={handleToggleTask} />)
          }
          </div>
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
      <TaskModal isOpen={isTaskModalOpen} closeModal={closeModal} listName={name}/>
    </div>
  );
}

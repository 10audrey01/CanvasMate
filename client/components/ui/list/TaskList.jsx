"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { CirclePlus } from "lucide-react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useDragContext } from "@/contexts/DragContext";
import { ColorPicker } from "antd";
import UserTask from "../task/UserTask";
import NewTaskModal from "../modal/NewTaskModal";
import CompleteTaskSection from "./CompleteTaskSection";
import { motion } from "framer-motion";
import CanvasTask from "../task/CanvasTask";

export default function TaskList({
  list,
  tasks,
  isLoadingTasks,
  isAggregated,
}) {
  // Keep a local state of tasks to manage and update tasks in the UI (moving in/out of completed section)
  const [taskList, setTaskList] = useState(tasks);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const { editTask, editTodoList } = useTodoListsContext();
  const { isDragging } = useDragContext();
  const [isCompleteSectionOpen, setIsCompleteSectionOpen] = useState(false);
  const completeSectionRef = useRef(null);

  const openModal = () => setIsTaskModalOpen(true);
  const closeModal = () => setIsTaskModalOpen(false);

  // Update the task list so that when a task is toggled, it updates its completed status in the database
  const handleToggleTask = async (task, isCompleted) => {
    try {
      // Use the task's listId property if it exists (for aggregated view), otherwise use the list's ID
      const listId = task.originalListId || list._id;
      await editTask(listId, task._id, { completed: isCompleted });

      // Update local state
      setTaskList((prev) =>
        prev.map((t) =>
          t._id === task._id ? { ...t, completed: isCompleted } : t
        )
      );
    } catch (error) {
      console.error("Error adding updating task:", error);
    }
  };

  // Send the new list colour to the backend
  const changeListColour = async (colour) => {
    // Ensure the colour is sent in the correct format
    const colourString =
      typeof colour === "string" ? colour : colour.toHexString();
    try {
      await editTodoList(list._id, { colour: colourString });
    } catch (error) {
      console.error("Error adding updating task:", error);
    }
  };

  const toggleCompleteSection = () => {
    setIsCompleteSectionOpen((prev) => !prev);
  };

  // When the section opens, scroll it into view automatically
  useEffect(() => {
    if (isCompleteSectionOpen && completeSectionRef.current) {
      setTimeout(() => {
        if (completeSectionRef.current) {
          completeSectionRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 300); // Match the duration of the animation
    }
  }, [isCompleteSectionOpen]);

  useEffect(() => {
    setTaskList(tasks);
  }, [tasks]);

  return (
    <div>
      <motion.div
        whileHover={{ boxShadow: "0 0px 8px rgba(0, 0, 0, 0.5)" }}
        style={{ border: `5px solid ${list.colour}` }}
        className="relative bg-white/20 backdrop-blur-md my-2 py-4 rounded-2xl text-center text-white min-w-80 w-[100%] h-[70vh]"
      >
        {/* Main List Component */}
        <h2 className="text-2xl font-bold mt-2 mb-6">{list.listName}</h2>
        {isLoadingTasks ? (
          <div className="flex h-[75%] items-center justify-center">
            <ClipLoader className="flex" color="#ffffff" size={30} />
          </div>
        ) : tasks.length === 0 ? (
          <p>No tasks!</p>
        ) : (
          <div className="overflow-y-auto h-[80%] custom-scrollbar overflow-x-hidden">
            <div className="min-h-0 p-2">
              {/* Map through the tasks and render them */}
              {taskList.map((task) => {
                if (!task.completed) {
                  if (task.type === "canvas") {
                    return (
                      <CanvasTask key={task._id} task={task} list={list} />
                    );
                  } else {
                    return (
                      <UserTask
                        key={task._id}
                        task={task}
                        onToggle={handleToggleTask}
                        list={list}
                      />
                    );
                  }
                }
                return null;
              })}
              {/* Completed Tasks Section */}
              <div className="relative bottom-0 left-0 flex flex-col my-5 ml-2">
                <motion.button
                  layout={!isDragging.current}
                  initial={false}
                  onClick={toggleCompleteSection}
                  className="text-sm text-white flex items-center cursor-pointer"
                  whileHover={{ color: "#3b82f6" }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    initial={false}
                    animate={{ rotate: isCompleteSectionOpen ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronRight size={18} />
                  </motion.div>
                  <span className="ml-1">Completed</span>
                </motion.button>

                <motion.div
                  ref={completeSectionRef}
                  initial={false}
                  animate={{
                    height: isCompleteSectionOpen ? "auto" : 0,
                    opacity: isCompleteSectionOpen ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  style={{ overflow: "hidden" }}
                >
                  <CompleteTaskSection
                    tasks={taskList.filter((task) => task.completed)}
                    onToggle={handleToggleTask}
                    list={list}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        )}
        {/* Colour Picker and Add Task Button */}
        {!isAggregated && (
          <>
            <div className="absolute bottom-0 left-0 flex justify-center m-5">
              <ColorPicker
                value={list.colour}
                trigger="hover"
                format="hex"
                onChangeComplete={changeListColour}
              >
                <img
                  style={{ width: 32 }}
                  className="transition-transform duration-300 ease-in-out hover:scale-105 cursor-pointer"
                  alt="Colour Wheel Icon"
                  src="/colour-wheel.svg"
                />
              </ColorPicker>
            </div>
            <div className="absolute bottom-0 right-0 flex justify-center m-5">
              <motion.button
                className="text-white font-bold rounded-full flex items-center cursor-pointer"
                onClick={openModal}
                data-testid="add-task-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <CirclePlus size={32} />
              </motion.button>
            </div>
          </>
        )}
      </motion.div>

      <NewTaskModal
        isOpen={isTaskModalOpen}
        closeModal={closeModal}
        list={list}
      />
    </div>
  );
}

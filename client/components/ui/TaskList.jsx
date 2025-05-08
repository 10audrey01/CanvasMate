"use client";

import { useEffect, useRef, useState } from "react";
import useCourses from "@/hooks/useCourses.js";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { CirclePlus } from "lucide-react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { ColorPicker } from "antd";
import CanvasTask from "./CanvasTask";
import UserTask from "./UserTask";
import TaskModal from "./TaskModal";
import CompleteTaskSection from "./CompleteTaskSection";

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
  const [isCompleteSectionOpen, setIsCompleteSectionOpen] = useState(false);
  const completeSectionRef = useRef(null);

  const openModal = () => setIsTaskModalOpen(true);
  const closeModal = () => setIsTaskModalOpen(false);

  // Update the task list so that when a task is toggled, it updates its completed status in the database
  const handleToggleTask = async (task, isCompleted) => {
    try {
      // Use the task's listId property if it exists (for aggregated view), otherwise use the list's ID
      const listId = task.listId || list._id;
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

  const changeListColour = async (colour) => {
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
      completeSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [isCompleteSectionOpen]);

  useEffect(() => {
    setTaskList(tasks);
  }, [tasks]);

  return (
    <div>
      <div
        style={{ border: `5px solid ${list.colour}` }}
        className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-center text-white min-w-80 w-[100%] h-[70vh] overflow-hidden"
      >
        <h2 className="text-2xl font-bold mt-2 mb-6">{list.listName}</h2>
        {isLoadingTasks ? (
          <div className="flex h-[75%] items-center justify-center">
            <ClipLoader className="flex" color="#ffffff" size={30} />
          </div>
        ) : tasks.length === 0 ? (
          <p>No tasks!</p>
        ) : (
          <div className="overflow-y-auto h-[80%] custom-scrollbar">
            <div className="min-h-0">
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
              })}

              <div className="relative bottom-0 left-0 flex flex-col my-5 ml-2">
                <button
                  onClick={toggleCompleteSection}
                  className="text-sm text-white hover:text-blue-600 flex items-center"
                >
                  {isCompleteSectionOpen ? (
                    <ChevronDown size={18} />
                  ) : (
                    <ChevronRight size={18} />
                  )}
                  <span className="ml-1">Completed</span>
                </button>

                {isCompleteSectionOpen && (
                  <div ref={completeSectionRef}>
                    <CompleteTaskSection
                      tasks={taskList.filter((task) => task.completed)}
                      onToggle={handleToggleTask}
                      list={list}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Show bottom controls only if not in aggregated view */}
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
                  className="cursor-pointer"
                  alt="Colour Wheel Icon"
                  src="/colour-wheel.svg"
                />
              </ColorPicker>
            </div>

            <div className="absolute bottom-0 right-0 flex justify-center m-5">
              <button
                className="hover:bg-white/20 text-white font-bold rounded-full flex items-center cursor-pointer"
                onClick={openModal}
                data-testid="add-task-button"
              >
                <CirclePlus size={32} />
              </button>
            </div>
          </>
        )}
      </div>
      {/* Only render the task modal if not in aggregated view */}
      {!isAggregated && (
        <TaskModal
          isOpen={isTaskModalOpen}
          closeModal={closeModal}
          list={list}
        />
      )}
    </div>
  );
}

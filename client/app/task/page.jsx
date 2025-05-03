"use client";

import TaskList from "@/components/ui/TaskList";
import useCourses from "@/hooks/useCourses";
import useAssignments from "@/hooks/useAssignments";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { TaskSidebar } from "@/components/ui/TasksSidebar";
import { useState } from "react";

export default function TasksPage() {
  const {
    courses,
    isLoading: coursesLoading,
    error: coursesError,
  } = useCourses();
  const {
    assignmentsByCourse,
    isLoading: assignmentsLoading,
    error: assignmentsError,
    fetchAssignments,
  } = useAssignments();

  const {todoLists, isLoading: todoListsLoading,  
    error: todoListsError, addTodoList} = useTodoListsContext();

  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  }

  useEffect(() => {
    if (courses.length === 0) return;

    courses.forEach((course) => {
      fetchAssignments(course.id);
      courses.isViewing = true;
    });
  }, [courses]);

  const isLoading = coursesLoading || assignmentsLoading || todoListsLoading;
  const error = coursesError || assignmentsError || todoListsError;
  const [lists, setLists] = useState([]);

  // Format the canvas courses and custom todo lists to have a common structure for the sidebar
  useEffect(() => {
    if (!courses || !todoLists) return;

    const formatted = [
      ...todoLists.map((list) => ({
        id: list._id,
        label: list.listName,
        type: "todo",
        isViewing: true,
      })),
      ...courses.map((course) => ({
        id: course.id,
        label: course.course_code,
        type: "course",
        isViewing: true,
      })),
    ];

    setLists(formatted);
    console.log("Formatted lists:", formatted);
  }, [courses, todoLists]);
  

  // Function to handle when a list is toggled in the sidebar
  const handleToggleViewing = (id) => {
    setLists((prev) =>
      prev.map((list) =>
        list.id === id ? { ...list, isViewing: !list.isViewing } : list
      )
    );
  };
  
  return (
    <ProtectedUserRoute>
      { isLoading ? (
      <div className="flex flex-col min-h-[50vh] items-center justify-center text-white">
        <ClipLoader color="#ffffff" size={50} />
      </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
        <h1>Error: {error.message}</h1>
      </div>
      ) : (
      <div className="flex gap-4 p-6 overflow-x-auto custom-scrollbar">
        <TaskSidebar lists={lists} handleToggleViewing={handleToggleViewing} handleAddTodoList={handleAddTodoList}/>

        {lists.map((list) => {
          if (list.isViewing === false) return null;

          // For now, the canvas courses and todo lists have different structures (because we getting the canvas course directly from canvas instead of the database) so they are handled separately
          if (list.type === "todo") {
            const todoList = todoLists.find((tl) => tl._id === list.id);
            const tasks = todoList?.tasks || [];
            return (
              <TaskList
                key={list.id}
                name={list.label}
                tasks={tasks}
                isLoadingTasks={!todoList}
                type="todo"
              />
            );
          }
          if (list.type === "course") {
            const course = courses.find((c) => c.id === list.id);
            const tasks = assignmentsByCourse[course?.id] || [];
            return (
              <TaskList
                key={list.id}
                name={list.label}
                tasks={tasks}
                isLoadingTasks={!course}
                type="course"
              />
            );
          }

          return null;
        })}
      </div>
      )
    }
    </ProtectedUserRoute>
  );
}

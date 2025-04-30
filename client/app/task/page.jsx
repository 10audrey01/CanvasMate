"use client";

import TaskList from "@/components/ui/TaskList";
import useCourses from "@/hooks/useCourses";
import useAssignments from "@/hooks/useAssignments";
import useTodoLists from "@/hooks/useTodoLists";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { TaskSidebar } from "@/components/ui/TasksSidebar";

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
    error: todoListsError, addTodoList} = useTodoLists();

  useEffect(() => {
    if (courses.length === 0) return;

    courses.forEach((course) => {
      fetchAssignments(course.id);
    });
  }, [courses]);

  const isLoading = coursesLoading || assignmentsLoading || todoListsLoading;
  const error = coursesError || assignmentsError || todoListsError;
  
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
      <div className="flex gap-4 p-6 overflow-x-auto">
        <TaskSidebar />
        {todoLists.map((todoList) => {
          const tasks = todoList.tasks
          const isLoadingTasks = tasks === undefined;

          return (
            <TaskList
              key={todoList._id}
              name={todoList.listName}
              tasks={tasks || []}
              isLoadingTasks={isLoadingTasks}
            />
          );
        })}
        {courses.map((course) => {
          const tasks = assignmentsByCourse[course.id];
          const isLoadingTasks = tasks === undefined;

          return (
            <TaskList
              key={course.id}
              name={course.course_code}
              tasks={tasks || []}
              isLoadingTasks={isLoadingTasks}
            />
          );
        })}
      </div>
      )
    }
    </ProtectedUserRoute>
  );
}

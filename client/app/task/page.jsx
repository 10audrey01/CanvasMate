"use client";

import TaskList from "@/components/ui/TaskList";
import useCourses from "@/hooks/useCourses";
import { useEffect } from "react";

export default function TasksPage() {
  const { courses, isLoading, error, fetchCourses } = useCourses();

  useEffect(() => {
    async function fetchData() {
      await fetchCourses();
    }
    fetchData();
  }, []);

  return isLoading || error ? (
    <div className="flex flex-col items-center justify-center h-screen text-white">
      <h1>LOADING OR ERROR MESSAGE</h1>
    </div>
  ) : (
    <div className="flex">
      {courses.map((course) => (
        <TaskList key={course.id} name={course.course_code} />
      ))}
    </div>
  );
}

"use client";

export default function Task({ task }) {
  console.log("Task:", task);

  return (
    <div className="flex justify-start">
      <input
        type="checkbox"
        className="mr-6"
        checked={task.has_submitted_submissions}
        onChange={() => {}}
      />
      {task.name}
    </div>
  );
}

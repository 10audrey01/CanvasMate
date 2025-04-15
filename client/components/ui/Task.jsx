"use client";

export default function Task({ task }) {
  return (
    <div className="flex justify-start">
      <input
        type="checkbox"
        className="mr-6"
        checked={true}
        onChange={() => {}}
      />
      This is a task
    </div>
  );
}

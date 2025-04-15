import Task from "./Task";

export default function TaskList({ name, tasks }) {
  return (
    <div className="bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-center text-white max-w-sm h-[70vh]">
      <h2 className="text-2xl font-light mb-4">{name}</h2>
      <Task />
    </div>
  );
}

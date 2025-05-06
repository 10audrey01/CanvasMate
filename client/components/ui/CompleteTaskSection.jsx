import CanvasTask from "./CanvasTask";
import UserTask from "./UserTask";

export default function CompleteTaskSection({ tasks, onToggle, listName }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="flex flex-col mt-2 ml-6 text-sm border-l border-white/20 pl-4">
        <div className="flex items-center mt-2 text-white/60">
          No completed tasks
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col mt-2 ml-6 text-sm border-l border-white/20 pl-4">
      <div className="flex flex-col mt-2">
        {tasks.map((task) =>
          task.type === "canvas" ? (
            <CanvasTask key={task._id} task={task} listName={listName} />
          ) : (
            <UserTask
              key={task._id}
              task={task}
              onToggle={onToggle}
              listName={listName}
            />
          )
        )}
      </div>
    </div>
  );
}

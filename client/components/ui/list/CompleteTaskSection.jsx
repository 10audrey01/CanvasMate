import CanvasTask from "../task/CanvasTask";
import UserTask from "../task/UserTask";


export default function CompleteTaskSection({ tasks, onToggle, list }) {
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
            <CanvasTask key={task._id} task={task} list={list} />
          ) : (
            <UserTask
              key={task._id}
              task={task}
              onToggle={onToggle}
              list={list}
            />
          )
        )}
      </div>
    </div>
  );
}

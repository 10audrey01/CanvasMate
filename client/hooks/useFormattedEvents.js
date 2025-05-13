import { useEffect, useState } from "react";
import { isMoreThanOneDay } from "@/lib/dateUtils";

const useFormattedEvents = (todoLists, isLoading, error) => {
  const [events, setEvents] = useState([]);

  // useEffect to fetch and format tasks and subtasks into events for the calendar
  useEffect(() => {
    if (!isLoading && !error) {
      const formattedEvents = todoLists
        // Only include lists where isViewing is true
        .filter((list) => list.isViewing)
        // Flatten the lists and their tasks/subtasks into a single array of events
        .flatMap((list) =>
          list.tasks.flatMap((task) => [
            {
              title: task.taskName,
              start: task.dueDate,
              end: task.dueDate,
              color: list.colour,
              extendedProps: {
                isSubtask: false,
                isScheduledTime: false,
                isCanvasTask: task.type === "canvas",
                listId: list._id,
                taskId: task._id,
                priority: task.priority,
                listName: list.listName,
                description: task.description,
              },
            },
            // If the task has a scheduled time, create an event for it
            // If the task is scheduled for more than 24 hours, display it as a block
            // Otherwise, display it as a normal event
            ...(task.startTime && task.endTime
              ? [
                  {
                    title: `${task.taskName} - Scheduled Time`,
                    start: task.startTime,
                    end: task.endTime,
                    color: list.colour,
                    ...(isMoreThanOneDay(task.endTime, task.startTime)
                      ? { display: "block" }
                      : {}),
                    extendedProps: {
                      isSubtask: false,
                      isCanvasTask: task.type === "canvas",
                      isScheduledTime: true,
                      listId: list._id,
                      taskId: task._id,
                      priority: task.priority,
                      listName: list.listName,
                      description: task.description,
                    },
                  },
                ]
              : []),
            ...task.subtasks.flatMap((subtask) => [
              {
                title: subtask.name,
                start: subtask.dueDate,
                end: subtask.dueDate,
                color: list.colour,
                priority: subtask.priority,
                extendedProps: {
                  isSubtask: true,
                  isScheduledTime: false,
                  listId: list._id,
                  taskId: task._id,
                  subtaskId: subtask._id,
                  priority: subtask.priority,
                  listName: list.listName,
                  description: subtask.description,
                },
              },
              // If the subtask has a scheduled time, create an event for it
              // If the subtask is scheduled for more than 24 hours, display it as a block
              // Otherwise, display it as a normal event
              ...(subtask.startTime && subtask.endTime
                ? [
                    {
                      title: `${subtask.name} - Scheduled Time`,
                      start: subtask.startTime,
                      end: subtask.endTime,
                      color: list.colour,
                      ...(isMoreThanOneDay(subtask.endTime, subtask.startTime)
                        ? { display: "block" }
                        : {}),
                      extendedProps: {
                        isSubtask: true,
                        isScheduledTime: true,
                        listId: list._id,
                        taskId: task._id,
                        subtaskId: subtask._id,
                        priority: subtask.priority,
                        listName: list.listName,
                        description: subtask.description,
                      },
                    },
                  ]
                : []),
            ]),
          ])
        );
      setEvents(formattedEvents);
    }
  }, [todoLists, isLoading, error]);

  return events;
};

export default useFormattedEvents;

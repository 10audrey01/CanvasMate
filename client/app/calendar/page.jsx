"use client";

// Import necessary libraries and components, including FullCalendar for rendering
// interactive calendars, ProtectedUserRoute for restricting access to authenticated
// users, and useTodoLists for fetching the user's todo lists.
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import "react-toastify/dist/ReactToastify.css";

import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Sidebar } from "@/components/ui/Sidebar";

// The CalendarPage component renders a calendar view that displays tasks and
// subtasks as events. It uses the FullCalendar library and is wrapped in a
// protected route to ensure only authenticated users can access it.
export default function CalendarPage() {
  const {
    todoLists,
    isLoading,
    error,
    editTask,
    editSubtask,
    editTodoList,
    addTodoList,
  } = useTodoListsContext();
  // The state variable 'events' stores the events that will be
  // displayed on the calendar.
  const [events, setEvents] = useState([]);
  const [viewMode, setViewMode] = useState("all");

  // Function to handle adding a new todo list
  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
      // Show a success message
      toast.success("List added successfully! You can add tasks in the tasks page.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        style: {
          fontSize: "0.85rem",
          borderRadius: "12px",
          fontFamily: "inherit",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        },
      });
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  };

  // Function to handle toggling the viewing state of a todo list
  const handleToggleViewing = async (list) => {
    try {
      // Toggle the isViewing state of the list
      const updatedList = { ...list, isViewing: !list.isViewing };
      await editTodoList(list._id, { isViewing: updatedList.isViewing });
    } catch (error) {
      console.error("Error toggling viewing state:", error);
    }
  };

  // Function to handle event drag-and-drop
  const handleEventDrop = async (info) => {
    const { event } = info;

    // Check if the event is a Canvas task
    if (event.extendedProps.isCanvasTask) {
      toast.warning("This is a Canvas task. The due time cannot be changed unless it is updated on Canvas.", {
        style: {
          fontSize: "0.85rem",
          borderRadius: "12px",
          fontFamily: "inherit",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        },
      });
      // Revert the event to its original position
      info.revert();
      return;
    }

    try {
      if (!event.extendedProps.isSubtask && !event.extendedProps.isScheduledTime) {
        // Path 1: Task without scheduled time
        await editTask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          { dueDate: event.start }
        );
      } else if (!event.extendedProps.isSubtask && event.extendedProps.isScheduledTime) {
        // Path 2: Task with scheduled time
        await editTask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          {
            startTime: event.start,
            endTime: event.end,
          }
        );
      } else if (!event.extendedProps.isScheduledTime) {
        // Path 3: Subtask without scheduled time
        await editSubtask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          event.extendedProps.subtaskId,
          { dueDate: event.start }
        );
      } else {
        // Path 4: Subtask with scheduled time
        await editSubtask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          event.extendedProps.subtaskId,
          {
            startTime: event.start,
            endTime: event.end,
          }
        );
      }

      // Update the local state
      setEvents((prevEvents) =>
        prevEvents.map((e) =>
          e.id === event.id && event.extendedProps.isScheduledTime && !event.start ? { ...e, start: event.start, end: event.end } : e
        )
      );
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };


  // Function to handle event resizing
  const handleEventResize = async (info) => {
    const { event } = info;

    // Only handle resizing for subtasks with scheduled time
    if (event.extendedProps.isScheduledTime) {
      try {
        if (event.extendedProps.isSubtask){
          await editSubtask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          event.extendedProps.subtaskId,
          {
            startTime: event.start,
            endTime: event.end,
          }
          );
        } else {
          await editTask(
          event.extendedProps.listId,
          event.extendedProps.taskId,
          {
            startTime: event.start,
            endTime: event.end,
          }
          );
        }

        // Update the local state
        setEvents((prevEvents) =>
          prevEvents.map((e) =>
            e.id === event.id ? { ...e, start: event.start, end: event.end } : e
          )
        );
      } catch (error) {
        console.error("Error resizing event:", error);
      }
    } else {
      // Revert the event if resizing is not allowed
      toast.warning("Due date timeslots for tasks are fixed and cannot be changed.", {
          style: {
            fontSize: "0.85rem",
            borderRadius: "12px",
            fontFamily: "inherit",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          },
        });
      info.revert();
    }
  };

  // The useEffect hook fetches and formats tasks and subtasks into events when
  // the todoLists data is available. It updates the formattedEvents whenever
  // the todoLists, isLoading, or error values change.
  useEffect(() => {
    if (!isLoading && !error) {
      const formattedEvents = todoLists
        .filter((list) => list.isViewing) // Only include lists where isViewing is true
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
              },
            },
            ...(task.startTime && task.endTime
            ? [
              {
                 title: `${task.taskName} - Scheduled Time`,
                  start: task.startTime,
                  end: task.endTime,
                  color: list.colour,
                  extendedProps: {
                    isSubtask: false,
                    isCanvasTask: task.type === "canvas",
                    isScheduledTime: true,
                    listId: list._id,
                    taskId: task._id,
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
                extendedProps: {
                  isSubtask: true,
                  isScheduledTime: false,
                  listId: list._id,
                  taskId: task._id,
                  subtaskId: subtask._id,
                },
              },
              ...(subtask.startTime && subtask.endTime
                ? [
                    {
                      title: `${subtask.name} - Scheduled Time`,
                      start: subtask.startTime,
                      end: subtask.endTime,
                      color: list.colour,
                      extendedProps: {
                        isSubtask: true,
                        isScheduledTime: true,
                        listId: list._id,
                        taskId: task._id,
                        subtaskId: subtask._id,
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

  // The render function displays the calendar inside a styled container. The
  // FullCalendar component is configured with plugins for day, week, and month
  // views, and includes features like editable events, selectable dates, and a
  // custom toolbar.
  return (
    <ProtectedUserRoute>
      <div className="min-h-screen p-4 mr-4 flex flex-col overflow-hidden bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600">
        <div className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-white min-w-80 w-full h-[80vh]">
          <div className="flex gap-4 p-6 h-full">
            <Sidebar
              lists={todoLists}
              handleToggleViewing={handleToggleViewing}
              handleAddTodoList={handleAddTodoList}
              viewMode={viewMode}
              setViewMode={setViewMode}
              pageType="calendar"
            />
            <div className="flex-1 h-full mr-2">
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                events={events}
                editable={true}
                selectable={true}
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay",
                }}
                height="100%"
                eventTimeFormat={{
                  hour: "numeric",
                  minute: "2-digit",
                  meridiem: "short",
                }}
                displayEventEnd={true}
                // Custom event rendering
                eventDisplay="list-item"
                // Handle drag-and-drop
                eventDrop={handleEventDrop} 
                    // Handle resizing
                eventResize={handleEventResize}
                // Allow resizing from the start of the event
                eventResizableFromStart={true}
              />
            </div>
          </div>
        </div>
      </div>
    </ProtectedUserRoute>
  );
}
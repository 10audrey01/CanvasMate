"use client";

// Import necessary libraries and components for rendering the calendar and managing state.
import { useState, useRef } from "react";
import { toast } from "react-toastify";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { ClipLoader } from "react-spinners";
import { motion } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Sidebar from "@/components/ui/sidebar/Sidebar";
import { eventWithPopover } from "@/lib/calendarRenderers";
import useFormattedEvents from "@/hooks/useFormattedEvents";

// The CalendarPage component renders a calendar view that displays tasks and subtasks as events.
// It uses the FullCalendar library and is wrapped in a protected route to ensure only authenticated users can access it.
export default function CalendarPage() {
  const {
    todoLists,
    isLoading,
    error,
    editTodoList,
    addTodoList,
    editSubtask,
    editTask,
  } = useTodoListsContext();

  // State to store the events displayed on the calendar
  const [viewMode, setViewMode] = useState("all");
  const events = useFormattedEvents(todoLists, isLoading, error);

  // Function to handle adding a new todo list
  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
      // Display a success message when a list is added
      toast.success(
        "List added successfully! You can add tasks in the tasks page.",
        {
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
        }
      );
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  };

  // Function to toggle the viewing state of a todo list (e.g., show/hide tasks from the list on the calendar)
  const handleToggleViewing = async (list) => {
    try {
      // Toggle the isViewing state of the list
      const updatedList = { ...list, isViewing: !list.isViewing };
      await editTodoList(list._id, { isViewing: updatedList.isViewing });
    } catch (error) {
      console.error("Error toggling viewing state:", error);
    }
  };

  // Function to handle drag-and-drop of events on the calendar
  const handleEventDrop = async (info) => {
    const { event } = info;

    // Prevent changes to Canvas tasks as they are managed externally
    if (event.extendedProps.isCanvasTask) {
      toast.warning(
        "This is a Canvas task. The due time cannot be changed unless it is updated on Canvas.",
        {
          style: {
            fontSize: "0.85rem",
            borderRadius: "12px",
            fontFamily: "inherit",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          },
        }
      );
      // Revert the event to its original position
      info.revert();
      return;
    }

    try {
      if (
        !event.extendedProps.isSubtask &&
        !event.extendedProps.isScheduledTime
      ) {
        // Path 1: Task without scheduled time
        await editTask(event.extendedProps.listId, event.extendedProps.taskId, {
          dueDate: event.start,
        });
      } else if (
        !event.extendedProps.isSubtask &&
        event.extendedProps.isScheduledTime
      ) {
        // Path 2: Task with scheduled time
        await editTask(event.extendedProps.listId, event.extendedProps.taskId, {
          startTime: event.start,
          endTime: event.end,
        });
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
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };

  // Function to handle resizing of events on the calendar
  const handleEventResize = async (info) => {
    const { event } = info;

    // Only allow resizing for events with scheduled times
    if (event.extendedProps.isScheduledTime) {
      try {
        if (event.extendedProps.isSubtask) {
          // Update a subtask's scheduled time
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
          // Update a task's scheduled time
          await editTask(
            event.extendedProps.listId,
            event.extendedProps.taskId,
            {
              startTime: event.start,
              endTime: event.end,
            }
          );
        }
      } catch (error) {
        console.error("Error resizing event:", error);
      }
    } else {
      // Prevent resizing for events without scheduled times
      toast.warning(
        "Due date timeslots for tasks are fixed and cannot be changed.",
        {
          style: {
            fontSize: "0.85rem",
            borderRadius: "12px",
            fontFamily: "inherit",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          },
        }
      );
      // Revert the event to its original size
      info.revert();
    }
  };

  const calendarContainerReference = useRef(null);

  // The render function displays the calendar inside a styled container. The
  // FullCalendar component is configured with plugins for day, week, and month
  // views, and includes features like editable events, selectable dates, and a
  // custom toolbar.
  return (
    <ProtectedUserRoute>
      {isLoading ? (
        <div className="flex flex-col min-h-[65vh] items-center justify-center text-white">
          <ClipLoader color="#ffffff" size={75} />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
          <h1>Error: {error.message}</h1>
        </div>
      ) : (
        <div className="p-6 pr-12 relative" ref={calendarContainerReference}>
          <motion.div
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.8,
              transition: { duration: 0.4 },
            }}
            transition={{ duration: 0.2 }}
            className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-white min-w-80 w-full h-[80vh] custom-scrollbar"
          >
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
                  eventContent={eventWithPopover}
                  fixedMirrorParent={calendarContainerReference.current}
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </ProtectedUserRoute>
  );
}

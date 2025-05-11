"use client";

// Import necessary libraries and components, including FullCalendar for rendering
// interactive calendars, ProtectedUserRoute for restricting access to authenticated
// users, and useTodoLists for fetching the user's todo lists.
import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { Popover } from "antd";
import { CalendarClock } from "lucide-react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { ClipLoader } from "react-spinners";
import { motion } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import PriorityBadge from "@/components/ui/task/PriorityBadge";
import Badge from "@/components/ui/task/Badge";
import CanvasLogo from "@/components/ui/CanvasLogo";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Sidebar from "@/components/ui/sidebar/Sidebar";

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

      // Update the local state
      setEvents((prevEvents) =>
        prevEvents.map((e) =>
          e.id === event.id &&
          event.extendedProps.isScheduledTime &&
          !event.start
            ? { ...e, start: event.start, end: event.end }
            : e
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
        if (event.extendedProps.isSubtask) {
          // If the event is a subtask, update the subtask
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
          // If the event is not a subtask, update the task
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
      info.revert();
    }
  };

  // This function defines what information the popover(tooltip) displays.
  // It is called when defining the content of a popover in the function.
  // `eventWithPopover()`.
  const popoverContent = (eventInfo) => {
    console.log(eventInfo.start);
    return (
      <div className="flex flex-col">
        <div className="flex items-center">
          <div className="flex flex-col max-w-sm">
            <div className="text-wrap text-xs w-full">{eventInfo.extendedProps.description}</div>
            <div className="flex gap-2 flex-wrap mt-1">
              {eventInfo.start && (
                <Badge
                  icon={
                    <CalendarClock className="inline my-0.5 mr-2" size={16} />
                  }
                  // Option 1: If the event is scheduled for longer than 24 hours, display both days in the range (e.g 19 Mon 05:00 - 21 Wed 07:00)
                  // Option 2: If the event is scheduled but not longer than 24 hours, display the day and the hour range (e.g 19 Mon, 05:00 - 07:00)
                  // Option 3: If the event is not scheduled, display the start time (e.g 19 Mon, 05:00)
                  value={
                    eventInfo.extendedProps.isScheduledTime
                      ? isMoreThanOneDay(eventInfo.end, eventInfo.start)
                        ? `${getDateAsString(
                            eventInfo.start,
                            false
                          )} ${getDateAsString(
                            eventInfo.start,
                            true
                          )} - ${getDateAsString(
                            eventInfo.end,
                            false
                          )} ${getDateAsString(eventInfo.end, true)}` // Option 1
                        : `${getDateAsString(
                            eventInfo.start,
                            false
                          )}, ${getDateAsString(
                            eventInfo.start,
                            true
                          )} - ${getDateAsString(eventInfo.end, true)}` // Option 2
                      : `${getDateAsString(
                          eventInfo.start,
                          false
                        )}, ${getDateAsString(eventInfo.start, true)}` // Option 3
                  }
                />
              )}
              <PriorityBadge priority={eventInfo.extendedProps.priority} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // This function defines the content of each event
  // It is called in the `eventContent` property in the FullCalendar component
  const eventWithPopover = (eventInfo) => {
    const { event } = eventInfo;
    // If the task is a canvas task, we want the title of the Popover to include the Canvas Icon
    const popOverTitle = (
      <div className="flex gap-8 justify-between items-center border-b pb-1">
        <div className="flex gap-1">
          {event.extendedProps.isCanvasTask && <CanvasLogo className="h-5" />}
          <h3 className="text-sm font-bold" >{event.title}</h3>
        </div>
        <h3 className="text-sm italic font-light">{`From List: ${event.extendedProps.listName}`}</h3>
      </div>
    );

    return (
      <Popover
        title={popOverTitle}
        content={popoverContent(event)}
        trigger="click"
      >
        <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
          <div
            style={{
              backgroundColor:
                event.backgroundColor || event.borderColor || "#3788d8",
              width: 10,
              height: 10,
              borderRadius: "50%",
              marginRight: 5,
              flexShrink: 0,
              flexGrow: 0,
            }}
          />
          <div className="fc-event-title">
            {
              // Option 1: If the event is scheduled (for under and over 24 hours), display start time, end time and the title (e.g 11:00 - 14:00 Shopping - Scheduled Time)
              // Option 2: If the event is not scheduled, display the start time (due date) and the title (e.g 11.59 A1)
              event.extendedProps.isScheduledTime
                ? `${getDateAsString(event.start, true)} - ${getDateAsString(
                    event.end,
                    true
                  )} ${event.title}`
                : `${getDateAsString(event.start, true)} ${event.title}`
            }
          </div>
        </div>
      </Popover>
    );
  };

  // The useEffect hook fetches and formats tasks and subtasks into events when
  // the todoLists data is available. It updates the formattedEvents whenever
  // the todoLists, isLoading, or error values change.
  useEffect(() => {
    if (!isLoading && !error) {
      const formattedEvents = todoLists
        // Only include lists where isViewing is true
        .filter((list) => list.isViewing)
        // Flatten the lists and their tasks/subtasks into a single array of events
        .flatMap((list) =>
          //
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
            // Flatten the subtasks of the task into events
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

  const calendarContainerReference = useRef(null)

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
            <div className="flex gap-4 p-6 h-full" >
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

// Helper function to transform a date into a string
const getDateAsString = (date, isHourFormat) => {
  // If isHourFormat is true, we only want to return the hours of the date
  // Otherwise we only return the day name and day number
  const options = isHourFormat
    ? {
        hour: "numeric",
        minute: "2-digit",
        hour12: false,
      }
    : {
        weekday: "short",
        day: "numeric",
      };

  return new Date(date).toLocaleString("en-US", options);
};

// Helper function to check if the difference between two dates are
// more than 24 hours
const isMoreThanOneDay = (endDate, startDate) => {
  return new Date(endDate) - new Date(startDate) > 86400000;
};

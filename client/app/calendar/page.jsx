"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { useState, useEffect } from "react";
import useTodoLists from "@/hooks/useTodoLists";

export default function CalendarPage() {
  const { todoLists, isLoading, error } = useTodoLists();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (!isLoading && !error) {
      const formattedEvents = todoLists.flatMap((list) =>
        list.tasks.flatMap((task) => [
          {
            title: task.taskName,
            start: task.dueDate,
            end: task.dueDate,
          },
          ...task.subtasks.flatMap((subtask) => [
            {
              title: subtask.name,
              start: subtask.dueDate,
              end: subtask.dueDate,
            },
            ...(subtask.startTime && subtask.endTime
              ? [
                  {
                    title: `Scheduled time for '${subtask.name}'`,
                    start: subtask.startTime,
                    end: subtask.endTime,
                  },
                ]
              : []),
          ]),
        ])
      );
      setEvents(formattedEvents);
    }
  }, [todoLists, isLoading, error]);

  return (
    <ProtectedUserRoute>
      <div className="p-6">
        <div className="relative bg-white/20 backdrop-blur-md p-4 mx-4 rounded-2xl shadow-xl text-white min-w-80 w-full h-[80vh]">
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
          />
        </div>
      </div>
    </ProtectedUserRoute>
  );
}
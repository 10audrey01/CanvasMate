"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { useState } from "react";

export default function CalendarPage() {
  const [events, setEvents] = useState([
    { title: "Event 1", date: "2025-05-10" },
    { title: "Event 2", date: "2025-05-15" },
  ]);

  const handleDateClick = (info) => {
    alert(`Clicked on date: ${info.dateStr}`);
  };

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
          />
        </div>
      </div>
    </ProtectedUserRoute>
  );
}
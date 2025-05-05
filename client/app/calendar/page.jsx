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
        <h1 className="text-3xl font-bold mb-4 text-center">My Calendar</h1>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          editable={true}
          selectable={true}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          height="auto"
        />
      </div>
    </ProtectedUserRoute>
  );
}
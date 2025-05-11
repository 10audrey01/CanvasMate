"use client";

import { useState } from "react";
import { Calendar, ListFilter } from "lucide-react";
import ViewModeFilter from "./ViewModeFilter";
import AggregatedToggle from "./AggregatedToggle";
import ListManager from "./ListManager";

export default function Sidebar({
  lists,
  handleToggleViewing,
  handleAddTodoList,
  viewMode,
  setViewMode,
  isAggregated,
  setIsAggregated,
  pageType,
}) {
  const isCalendar = pageType === "calendar";

  return (
    <div className="w-64 min-w-64 h-full">
      {!isCalendar && (
        <>
          <ViewModeFilter
            viewMode={viewMode}
            setViewMode={setViewMode}
            isCalendar={isCalendar}
          />
          <AggregatedToggle
            isAggregated={isAggregated}
            setIsAggregated={setIsAggregated}
            isCalendar={isCalendar}
          />
        </>
      )}

      <ListManager
        lists={lists}
        handleToggleViewing={handleToggleViewing}
        handleAddTodoList={handleAddTodoList}
      />
    </div>
  );
}

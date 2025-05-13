"use client"; // Enables usage of React hooks and interactivity in this client component

// Component for toggling between view modes (e.g., grid vs list)
import ViewModeFilter from "./ViewModeFilter";
// Toggle to enable/disable aggregated view
import AggregatedToggle from "./AggregatedToggle";
// Component to manage todo lists
import ListManager from "./ListManager";

// Sidebar component for navigation and settings
export default function Sidebar({
  lists, // Array of todo lists
  handleToggleViewing, // Function to toggle visibility of lists
  handleAddTodoList, // Function to add a new todo list
  viewMode, // Current view mode (e.g., "Due Toaay")
  setViewMode, // Setter for view mode
  isAggregated, // Whether aggregated view is enabled
  setIsAggregated, // Setter for aggregated view toggle
  pageType, // Indicates current page context (e.g., "calendar")
}) {
  // Determine if current view is the calendar
  const isCalendar = pageType === "calendar";

  return (
    <div className="w-64 min-w-64 h-full">
      {/* Only show view and aggregation controls if not in calendar mode */}
      {!isCalendar && (
        <>
          <ViewModeFilter viewMode={viewMode} setViewMode={setViewMode} />
          <AggregatedToggle
            isAggregated={isAggregated}
            setIsAggregated={setIsAggregated}
          />
        </>
      )}

      {/* Always show the list manager */}
      <ListManager
        lists={lists}
        handleToggleViewing={handleToggleViewing}
        handleAddTodoList={handleAddTodoList}
      />
    </div>
  );
}

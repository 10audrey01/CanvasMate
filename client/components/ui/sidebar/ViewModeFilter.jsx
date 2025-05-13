// Calendar icon used in the filter header
import { Calendar } from "lucide-react";

// Component for selecting the view mode based on task due date
export default function ViewModeFilter({ viewMode, setViewMode }) {
  return (
    <div className="p-4 pb-0">
      <div className="rounded-md">
        {/* Header with icon and title */}
        <div className="flex items-center mb-2">
          <Calendar className="h-4 w-4 mr-2 text-gray-300" />
          <h3 className="text-sm font-medium text-gray-300">Filter by date</h3>
        </div>

        {/* Radio button group for selecting a view mode */}
        <div className="space-y-2">
          {["all", "daily", "weekly"].map((mode) => (
            <div className="flex items-center" key={mode}>
              {/* Radio input updates selected view mode */}
              <input
                type="radio"
                id={mode}
                name="view-mode"
                value={mode}
                checked={viewMode === mode}
                onChange={() => setViewMode(mode)}
                className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 focus:ring-blue-600 cursor-pointer"
              />
              {/* Label reflects the meaning of each mode */}
              <label
                htmlFor={mode}
                className="ml-2 text-sm text-white cursor-pointer"
              >
                {mode === "all"
                  ? "All tasks"
                  : mode === "daily"
                  ? "Due today"
                  : "Due this week"}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

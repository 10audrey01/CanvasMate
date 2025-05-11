import { Calendar } from "lucide-react";

export default function ViewModeFilter({ viewMode, setViewMode, isCalendar }) {
  return (
    <div className="p-4 pb-0">
      <div className="rounded-md">
        <div className="flex items-center mb-2">
          <Calendar
            className={`h-4 w-4 mr-2 ${
              isCalendar ? "text-gray-500" : "text-gray-300"
            }`}
          />
          <h3
            className={`text-sm font-medium ${
              isCalendar ? "text-gray-500" : "text-gray-300"
            }`}
          >
            Filter by date
          </h3>
        </div>
        <div className="space-y-2">
          {["all", "daily", "weekly"].map((mode) => (
            <div className="flex items-center" key={mode}>
              <input
                type="radio"
                id={mode}
                name="view-mode"
                value={mode}
                checked={viewMode === mode}
                onChange={() => setViewMode(mode)}
                disabled={isCalendar}
                className={`w-4 h-4 ${
                  isCalendar
                    ? "text-gray-500 bg-gray-500"
                    : "text-blue-600 bg-gray-700"
                } border-gray-600 focus:ring-blue-600`}
              />
              <label
                htmlFor={mode}
                className={`ml-2 text-sm ${
                  isCalendar
                    ? "text-gray-500 cursor-not-allowed"
                    : "text-white cursor-pointer"
                }`}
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

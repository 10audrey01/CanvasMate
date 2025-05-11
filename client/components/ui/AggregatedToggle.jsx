import { ListFilter } from "lucide-react";

export default function AggregatedToggle({
  isAggregated,
  setIsAggregated,
  isCalendar,
}) {
  return (
    <div className="p-4 pb-0">
      <div className="rounded-md">
        <div className="flex items-center mb-2">
          <ListFilter className="h-4 w-4 text-gray-300 mr-2" />
          <h3 className="text-sm text-gray-300 font-medium">View options</h3>
        </div>
        <div className="flex items-center">
          <label
            className={`relative inline-flex items-center cursor-pointer ${
              isCalendar ? "cursor-not-allowed opacity-50" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={isAggregated}
              onChange={() => setIsAggregated(!isAggregated)}
              disabled={isCalendar}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
            <span className="ml-3 text-sm font-medium text-white">
              Show all tasks in one list
            </span>
          </label>
        </div>
      </div>
      <div className="flex items-center mt-4 pt-2 border-t border-gray-700"></div>
    </div>
  );
}

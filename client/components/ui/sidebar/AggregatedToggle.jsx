import { ListFilter } from "lucide-react";

// AggregatedToggle component: renders a toggle switch to control whether all tasks are shown in one list
export default function AggregatedToggle({ isAggregated, setIsAggregated }) {
  return (
    <div className="p-4 pb-0">
      {/* Container with icon and section label */}
      <div className="rounded-md">
        <div className="flex items-center mb-2">
          {/* Filter icon displayed to the left of the section title */}
          <ListFilter className="h-4 w-4 text-gray-300 mr-2" />
          <h3 className="text-sm text-gray-300 font-medium">View options</h3>
        </div>

        {/* Toggle switch to enable or disable aggregated view */}
        <div className="flex items-center">
          <label className="relative inline-flex items-center cursor-pointer">
            {/* Hidden checkbox used as the actual input control for the toggle */}
            <input
              type="checkbox"
              checked={isAggregated}
              onChange={() => setIsAggregated(!isAggregated)}
              className="sr-only peer"
            />

            {/* Custom styled switch track and knob using Tailwind classes */}
            <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />

            {/* Label text shown beside the switch */}
            <span className="ml-3 text-sm font-medium text-white">
              Show all tasks in one list
            </span>
          </label>
        </div>
      </div>

      {/* Divider section that renders a horizontal line */}
      <div className="flex items-center mt-4 pt-2 border-t border-white"></div>
    </div>
  );
}

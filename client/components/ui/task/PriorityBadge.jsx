import { getPriorityColor, getPriorityDot } from "@/lib/getPriority";

export default function PriorityBadge({ priority = "Medium" }) {
  return (
    <div
      className={`flex items-center text-xs rounded-full px-2 py-0.5 border ${getPriorityColor(
        priority
      )}`}
    >
      <span
        className={`w-2 h-2 rounded-full mr-2 ${getPriorityDot(priority)}`}
      />
      <span className="capitalize">{priority} Priority</span>
    </div>
  );
}

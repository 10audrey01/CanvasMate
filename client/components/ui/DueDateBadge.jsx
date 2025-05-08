import { CalendarClock } from "lucide-react";
import formatDate from "@/lib/formatDate";

export default function DateBadge({ date }) {
  return (
    <div
      className={`flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5`}
    >
      <CalendarClock className="inline my-0.5 mr-2" size={16} />
      {formatDate(date)}
    </div>
  );
}

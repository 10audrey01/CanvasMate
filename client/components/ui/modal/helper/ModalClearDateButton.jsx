import {Eraser} from "lucide-react"
export default function ClearDateButton({
    setDate = null,
    setStartTime = null,
    setEndTime = null,
  }) {
    return (
      <button
        onClick={() => {
          if (setDate) setDate(null);
          if (setStartTime) setStartTime(null);
          if (setEndTime) setEndTime(null);
        }}
      >
        <Eraser className={`text-blue-400 hover:text-blue-600 cursor-pointer h-4`} />
      </button>
    );
  }
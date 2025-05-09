import { useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import ModalPrioritySelector from "./modal/ModalPrioritySelector";
import ModalDatePicker from "./modal/ModalDatePicker";
import ModalNameInput from "./modal/ModalNameInput";
import ModalCancelButton from "./modal/ModalCancelButton";
import ModalSubmitButton from "./modal/ModalSubmitButton";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Modal } from "antd";

export default function SubtaskForm({ list, task, onClose }) {
  const { addSubtaskToTask } = useTodoListsContext();
  const [subtaskName, setSubtaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [dueDate, setDueDate] = useState(null);
  const [showAdvancedTimes, setShowAdvancedTimes] = useState(false);

  const handleSubmit = async () => {
    if (!subtaskName.trim()) {
      alert("Please provide a subtask name");
      return;
    }

    if ((startDateTime && !endDateTime) || (!startDateTime && endDateTime)) {
      alert("Please provide both start and stop times, or leave both empty.");
      return;
    }

    if (startDateTime && endDateTime) {
      const timeDifference = (endDateTime - startDateTime) / (1000 * 60 * 60);
      if (timeDifference > 24) {
        alert(
          "The scheduled time for a task cannot exceed 24 hours. Please adjust the start and stop times."
        );
        return;
      }
    }

    const newSubtask = {
      name: subtaskName.trim(),
      priority: priority,
      completed: false,
      startTime: startDateTime ? startDateTime.toISOString() : null,
      endTime: endDateTime ? endDateTime.toISOString() : null,
      dueDate: dueDate ? dueDate.toISOString() : null,
    };

    try {
      await addSubtaskToTask(list._id, task._id, newSubtask);
      onClose();
      setSubtaskName("");
      setPriority("Medium");
      setStartDateTime(null);
      setEndDateTime(null);
      setDueDate(null);
      setShowAdvancedTimes(false);
    } catch (error) {
      console.error("Failed to add subtask:", error);
      alert("Failed to add subtask. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-10">
      <div className="bg-white text-black rounded-xl p-6 w-[22rem] shadow-2xl border border-gray-300">
        <h2 className="text-lg font-semibold mb-4">Add Subtask</h2>
        <ModalNameInput
          placeholder="Enter subtask name"
          value={subtaskName}
          onChange={(e) => {
            setSubtaskName(e.target.value);
          }}
        />
        <ModalPrioritySelector
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        />
        <ModalDatePicker
          name="Due Date"
          placeholder="Select due date"
          value={dueDate}
          onChange={setDueDate}
        />

        <button
          onClick={() => setShowAdvancedTimes(!showAdvancedTimes)}
          className="text-sm text-blue-600 hover:underline mb-3"
        >
          {showAdvancedTimes
            ? "Hide Task Scheduling"
            : "Add Start/End Time Scheduling"}
        </button>

        {showAdvancedTimes && (
          <>
            <ModalDatePicker
              name="Start (Optional)"
              placeholder="Select start time"
              value={startDateTime}
              onChange={(date) => setStartDateTime(date)}
            />

            <ModalDatePicker
              name="End (Optional)"
              placeholder="Select end time"
              value={endDateTime}
              onChange={(date) => setEndDateTime(date)}
            />
          </>
        )}

        <div className="p-6 border-t flex justify-end gap-2">
          <ModalCancelButton onClick={onClose} />
          <ModalSubmitButton
            name="Save"
            onClick={handleSubmit}
            disabled={!subtaskName.trim()}
          />
        </div>
      </div>
    </div>
  );
}

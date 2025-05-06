import { useTodoListsContext } from "@/contexts/TodoListContext";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useState } from "react";

export default function SubtaskModal({ task, listName }) {
    const { addSubtaskToTask, deleteSubtask, editSubtask } =
        useTodoListsContext();
    const [newSubtaskName, setNewSubtaskName] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [showModal, setShowModal] = useState(false);
    const [startDateTime, setStartDateTime] = useState(null);
    const [endDateTime, setEndDateTime] = useState(null);
    const [dueDate, setDueDate] = useState(null);
    const [showAdvancedTimes, setShowAdvancedTimes] = useState(false);

    const handleSubtaskToggle = async (subtaskId, wasCompleted) => {
        try {
            await editSubtask(listName, task._id, subtaskId, {
                completed: !wasCompleted,
            });
        } catch (error) {
            console.error("Error updating subtask:", error);
        }
    };

    const handleAddSubtask = async () => {
        if (!newSubtaskName.trim()) {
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
            name: newSubtaskName.trim(),
            priority: priority,
            completed: false,
            startTime: startDateTime ? startDateTime.toISOString() : null,
            endTime: endDateTime ? endDateTime.toISOString() : null,
            dueDate: dueDate ? dueDate.toISOString() : null,
        };

        try {
            await addSubtaskToTask(listName, task._id, newSubtask);
            task.subtasks.push(newSubtask);
            setShowModal(false);
            setNewSubtaskName("");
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

    const handleDeleteSubtask = async (subtaskId) => {
        console.log(subtaskId);
        console.log("Deleting subtask with:", { listName, taskId: task._id, subtaskId });
        try {
            await deleteSubtask(listName, task._id, subtaskId);
            task.subtasks = task.subtasks.filter(sub => sub._id !== subtaskId);
        } catch (error) {
            console.error("Failed to remove subtask:", error);
        }
    };

    const getPriorityColor = (selectedPriority) => {
        const colors = {
            Low: "bg-green-100 text-green-800 border-green-300",
            Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
            High: "bg-red-100 text-red-800 border-red-300",
        };
        return colors[selectedPriority] || colors.Medium;
    };

    const getPriorityDot = (selectedPriority) => {
        const colors = {
            Low: "bg-green-500",
            Medium: "bg-yellow-500",
            High: "bg-red-500",
        };
        return colors[selectedPriority] || colors.Medium;
    };

    return (
        <div>
            <div className="flex flex-col mt-2 ml-6 text-sm border-l border-white/20 pl-4">
                {task.subtasks.map((sub, index) => (
                    <div key={sub._id || index} className="flex items-center justify-between mb-1">
                        <div className="flex flex-col">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="mr-2"
                                    checked={sub.completed}
                                    onChange={() => handleSubtaskToggle(sub._id, sub.completed)}
                                />
                                <span className={sub.completed ? "line-through text-gray-400" : ""}>
                                    {sub.name}
                                </span>
                            </div>
                            <div className="flex gap-2 flex-wrap mt-1">
                                <div
                                    className={`flex items-center text-xs rounded-full px-2 py-0.5 border ${getPriorityColor(
                                        (sub.priority || "Medium").toLowerCase()
                                    )}`}
                                >
                                    <span
                                        className={`w-2 h-2 rounded-full mr-2 ${getPriorityDot(
                                            (sub.priority || "Medium").toLowerCase()
                                        )}`}
                                    ></span>
                                    <span className="capitalize">{sub.priority || "Medium"} Priority</span>
                                </div>
                                {sub.dueDate && (
                                    <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5">
                                        <CalendarClock className="inline my-0.5 mr-2" size={16} />
                                        {new Date(sub.dueDate).toLocaleString()}
                                    </div>
                                )}
                                {sub.startTime && (
                                    <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
                                        Start: {new Date(sub.startTime).toLocaleString()}
                                    </div>
                                )}
                                {sub.endTime && (
                                    <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
                                        End: {new Date(sub.endTime).toLocaleString()}
                                    </div>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={() => handleDeleteSubtask(sub._id)}
                            className="text-red-400 hover:text-red-600"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
                <div className="flex items-center mt-2">
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center px-4 py-2 bg-white/80 text-green-500 hover:bg-white hover:text-green-700 border border-green-300 rounded-md shadow-sm transition-all"
                    >
                        <Plus size={20} className="mr-1" />
                        Add Subtask
                    </button>
                </div>

                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
                        <div className="bg-white text-black rounded-xl p-6 w-[22rem] shadow-2xl border border-gray-300">
                            <h2 className="text-lg font-semibold mb-4">Add Subtask</h2>

                            <input
                                type="text"
                                placeholder="Subtask name"
                                className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
                                value={newSubtaskName}
                                onChange={(e) => setNewSubtaskName(e.target.value)}
                            />
                            <div className="text-sm font-semibold mb-1">Priority</div>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                            <div
                                className={`mb-3 px-3 py-1 rounded-md text-sm inline-flex items-center border ${getPriorityColor(
                                    priority
                                )}`}
                            >
                                <span
                                    className={`mr-2 inline-block w-2 h-2 rounded-full ${getPriorityDot(
                                        priority
                                    )}`}
                                ></span>
                                <span className="capitalize">{priority} Priority</span>
                            </div>

                            <div className="text-sm font-semibold mb-1">Due Date</div>
                            <DatePicker
                                selected={dueDate}
                                onChange={(date) => setDueDate(date)}
                                showTimeSelect
                                timeIntervals={15}
                                dateFormat="Pp"
                                className="w-full border px-3 py-2 mb-4 rounded focus:outline-none focus:ring focus:border-blue-400 z-10"
                                placeholderText="Select Due Date"
                                portalId="root-portal"
                                popperPlacement="right"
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
                                    <div className="text-sm font-semibold mb-1">
                                        Start (Optional)
                                    </div>
                                    <DatePicker
                                        selected={startDateTime}
                                        onChange={(date) => setStartDateTime(date)}
                                        showTimeSelect
                                        timeIntervals={15}
                                        dateFormat="Pp"
                                        className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
                                        placeholderText="Select Start"
                                        portalId="root-portal"
                                        popperPlacement="right"
                                    />
                                    <div className="text-sm font-semibold mb-1">
                                        End (Optional)
                                    </div>
                                    <DatePicker
                                        selected={endDateTime}
                                        onChange={(date) => setEndDateTime(date)}
                                        showTimeSelect
                                        timeIntervals={15}
                                        dateFormat="Pp"
                                        className="w-full border px-3 py-2 mb-4 rounded focus:outline-none focus:ring focus:border-blue-400"
                                        placeholderText="Select End"
                                        portalId="root-portal"
                                        popperPlacement="right"
                                    />
                                </>
                            )}

                            <div className="p-6 border-t flex justify-end gap-2">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border rounded-md text-red-600 hover:bg-red-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddSubtask}
                                    disabled={!newSubtaskName.trim()}
                                    className={`px-4 py-2 rounded-md text-white transition-colors ${newSubtaskName.trim()
                                        ? "bg-green-600 hover:bg-green-700"
                                        : "bg-green-400 cursor-not-allowed"
                                        }`}
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

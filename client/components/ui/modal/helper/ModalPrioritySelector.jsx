import { getPriorityColor, getPriorityDot } from "@/lib/getPriority";

export default function ModalPrioritySelector({ value, onChange }) {
  return (
    <>
      <div className="text-sm font-semibold mb-1 text-white">Priority</div>
      <select
        data-testid="Priority"
        value={value}
        onChange={onChange}
        className="w-full px-3 pb-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400 bg-white text-gray-900"
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <div
        className={`px-3 py-1 rounded-md text-sm inline-flex items-center border ${getPriorityColor(
          value
        )}`}
      >
        <span
          className={`mr-2 inline-block w-2 h-2 rounded-full ${getPriorityDot(
            value
          )}`}
        ></span>
        <span className="capitalize">{value} Priority</span>
      </div>
    </>
  );
}

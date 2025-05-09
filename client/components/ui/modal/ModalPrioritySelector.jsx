import { getPriorityColor, getPriorityDot } from "@/lib/getPriority";

export default function ModalPrioritySelector({ value, onChange }) {
  return (
    <>
      <div className="text-sm font-semibold mb-1">Priority</div>
      <select
        value={value}
        onChange={onChange}
        className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <div
        className={`mb-3 px-3 py-1 rounded-md text-sm inline-flex items-center border ${getPriorityColor(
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

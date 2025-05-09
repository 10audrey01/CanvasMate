import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// This component is named ModalDatePicker as the DatePicker component is also used
export default function ModalDatePicker({
  name,
  placeholder,
  value,
  onChange,
  isWithPortal = false,
}) {
  return (
    <>
      <div className={name === "Due Date" ? "text-sm font-semibold mb-1" : "text-xs font-semibold mb-1" }>{name}</div>
      <DatePicker
        selected={value}
        onChange={onChange}
        showTimeSelect
        timeIntervals={15}
        dateFormat="Pp"
        placeholderText={placeholder}
        className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400 z-50"
        portalId="root-portal"
        popperPlacement="right"
        {...(isWithPortal && { withPortal: true })}
      />
    </>
  );
}

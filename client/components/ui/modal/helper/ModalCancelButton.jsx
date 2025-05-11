export default function CancelButton({ onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 border rounded-md text-red-600 hover:bg-red-100 transition-colors cursor-pointer ${className}`}
    >
      Cancel
    </button>
  );
}

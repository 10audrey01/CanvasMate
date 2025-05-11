export default function CancelButton({ onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md transition-colors cursor-pointer hover:scale-103 ${className}`}
    >
      Cancel
    </button>
  );
}

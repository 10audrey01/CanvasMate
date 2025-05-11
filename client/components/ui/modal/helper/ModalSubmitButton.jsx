export default function SubmitButton({
  name,
  onClick,
  disabled = false,
  className = "",
}) {
  const baseStyle =
    "px-4 py-2 rounded-md text-white transition-colors cursor-pointer";
  const enabledStyle = "bg-green-600 hover:bg-green-700 hover:scale-103";
  const disabledStyle = "bg-green-400 cursor-not-allowed";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${
        disabled ? disabledStyle : enabledStyle
      } ${className}`}
    >
      {name}
    </button>
  );
}

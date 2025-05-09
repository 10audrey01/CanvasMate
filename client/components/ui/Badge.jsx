export default function Badge({ icon = null, value }) {
  return (
    <div
      className={`flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 ml-1`}
    >
      {icon}
      {value}
    </div>
  );
}

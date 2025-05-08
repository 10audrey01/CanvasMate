export default function ModalNameInput({ placeholder, value, onChange }) {
  return (
    <>
      <div className="text-sm font-semibold mb-1">Name</div>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
      />
    </>
  );
}

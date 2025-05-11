export default function ModalNameInput({ placeholder, value, onChange }) {
  return (
    <>
      <div className="text-sm font-semibold mb-1 text-white">Name</div>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400 bg-white text-gray-900"
      />
    </>
  );
}

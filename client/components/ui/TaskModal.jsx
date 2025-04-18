export default function Modal({ isOpen, closeModal }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-700/20 z-50">
      <div className="bg-white p-5 rounded-lg w-[500px] h-[300px] shadow-lg flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold">Modal Title</h2>
        <p className="mt-3">This is the modal content.</p>
        <button
          onClick={closeModal}
          className="mt-4 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-800 cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}

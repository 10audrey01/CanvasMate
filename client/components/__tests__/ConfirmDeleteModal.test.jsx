import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";

// Create mock functions outside
const mockDeleteTodoList = jest.fn();
const mockDeleteTask = jest.fn();
const mockDeleteSubtask = jest.fn();
const mockCloseModal = jest.fn();

// Use doMock instead of jest.mock for more control
jest.doMock("@/contexts/TodoListContext", () => ({
    useTodoListsContext: () => ({
        todoLists: [],
        isLoading: false,
        error: null,
        addSubtaskToTask: jest.fn(),
        deleteSubtask: mockDeleteSubtask,
        editSubtask: jest.fn(),
        deleteTodoList: mockDeleteTodoList,
        deleteTask: mockDeleteTask
    }),
    TodoListsProvider: ({ children }) => <>{children}</>,
}));

jest.doMock("@/contexts/ThemeContext", () => ({
    useTheme: () => ({ theme: "light" }),
}));

// Import the component AFTER mocking
const ConfirmDeleteModal = require("@/components/ui/modal/ConfirmDeleteModal").default;

// Dummy data
const dummyList = { _id: "list1", listName: "Test List" };

describe("ConfirmDeleteModal", () => {
    beforeEach(() => {
        // Reset mocks before each test to ensure a clean state
        mockCloseModal.mockClear();
        mockDeleteTodoList.mockClear();
        mockDeleteTask.mockClear();
        mockDeleteSubtask.mockClear();
    });

    it("renders with list name and calls deleteTodoList when deleting a list", async () => {
        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
            />
        );

        // Verify if the modal shows up with the correct content
        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Do you really want to delete/)).toBeInTheDocument();
        expect(screen.getByText("Test List?")).toBeInTheDocument();

        // Simulate the delete action
        await fireEvent.click(screen.getByText("Delete"));

        // Need to wait for any async operations
        await new Promise(resolve => setTimeout(resolve, 0));

        // Assert that the mock function is called with the correct argument
        expect(mockDeleteTodoList).toHaveBeenCalledWith("list1");
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("renders with task name and calls deleteTask when deleting a task", async () => {
        const dummyList = { _id: "list1", listName: "Test List" };
        const dummyTask = { _id: "task1", taskName: "Test Task" };

        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}    // <-- include list here
                task={dummyTask}
            />
        );

        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Test Task\?/)).toBeInTheDocument();

        await fireEvent.click(screen.getByText("Delete"));
        await new Promise(resolve => setTimeout(resolve, 0));

        expect(mockDeleteTask).toHaveBeenCalledWith("list1", "task1");
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("renders with subtask name and calls deleteSubtask when deleting a subtask", async () => {
        const dummyList = { _id: "list1", listName: "Test List" };
        const dummyTask = { _id: "task1", taskName: "Test Task" };
        const dummySubtask = { _id: "subtask1", name: "Test Subtask" };

        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
                task={dummyTask}
                subtask={dummySubtask}
            />
        );

        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Test Subtask\?/)).toBeInTheDocument();

        await fireEvent.click(screen.getByText("Delete"));
        await new Promise(resolve => setTimeout(resolve, 0));

        expect(mockDeleteSubtask).toHaveBeenCalledWith("list1", "task1", "subtask1");
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("calls closeModal when cancel button is clicked", () => {
        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list1", listName: "Test List" }}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("does not render anything if isOpen is false", () => {
        render(
            <ConfirmDeleteModal
                isOpen={false}
                closeModal={mockCloseModal}
                list={{ _id: "list1", listName: "Test List" }}
            />
        );

        expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument();
    });

    it("logs error and does not close modal on deleteTodoList failure", async () => {
        mockDeleteTodoList.mockImplementationOnce(() => {
            throw new Error("Delete failed");
        });

        const dummyList = { _id: "list1", listName: "Test List" };

        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });

        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
            />
        );

        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        expect(mockDeleteTodoList).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove todo list:", expect.any(Error));

        consoleSpy.mockRestore();
    });

    it("logs error and does not close modal on deleteTask failure", async () => {
        mockDeleteTask.mockImplementationOnce(() => {
            throw new Error("Delete failed");
        });

        const dummyList = { _id: "list1", listName: "Test List" };
        const dummyTask = { _id: "task1", taskName: "Test Task" };

        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });

        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
                task={dummyTask}
            />
        );

        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        expect(mockDeleteTask).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove task:", expect.any(Error));

        consoleSpy.mockRestore();
    });


    it("logs error and does not close modal on deleteSubtask failure", async () => {
        mockDeleteSubtask.mockImplementationOnce(() => {
            throw new Error("Delete failed");
        });

        const dummyList = { _id: "list1", listName: "Test List" };
        const dummyTask = { _id: "task1", taskName: "Test Task" };
        const dummySubtask = { _id: "subtask1", name: "Test Subtask" };

        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });

        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
                task={dummyTask}
                subtask={dummySubtask}
            />
        );

        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        expect(mockDeleteSubtask).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove subtask:", expect.any(Error));

        consoleSpy.mockRestore();
    });


});
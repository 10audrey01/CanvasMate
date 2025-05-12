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

// Import the component after mocking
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
        // Render the modal with a list prop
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
        // Render the modal with a task and list prop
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

        // Verify modal contains task name
        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Test Task\?/)).toBeInTheDocument();

        // Simulate clicking the "Delete" button
        await fireEvent.click(screen.getByText("Delete"));
        await new Promise(resolve => setTimeout(resolve, 0));

        // Assert that deleteTask is called with the correct arguments (list id and task id)
        expect(mockDeleteTask).toHaveBeenCalledWith("list1", "task1");
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("renders with subtask name and calls deleteSubtask when deleting a subtask", async () => {
        // Render the modal with a subtask, task and list prop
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

        // Verify modal contains subtask name
        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Test Subtask\?/)).toBeInTheDocument();

        // Simulate clicking the "Delete" button
        await fireEvent.click(screen.getByText("Delete"));
        await new Promise(resolve => setTimeout(resolve, 0));

        // Assert that deleteSubtask is called with the correct arguments (list id, task id, and subtask id)
        expect(mockDeleteSubtask).toHaveBeenCalledWith("list1", "task1", "subtask1");
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("calls closeModal when cancel button is clicked", () => {
        // Render the modal with a list prop
        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list1", listName: "Test List" }}
            />
        );

        // Simulate clicking the "Cancel" button
        fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
        // Assert that closeModal is called to close the modal
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("does not render anything if isOpen is false", () => {
        // Render the modal with isOpen set to false
        render(
            <ConfirmDeleteModal
                isOpen={false}
                closeModal={mockCloseModal}
                list={{ _id: "list1", listName: "Test List" }}
            />
        );

        // Assert that the modal content does not render
        expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument();
    });

    it("logs error and does not close modal on deleteTodoList failure", async () => {
        // Mock deleteTodoList to throw an error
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

        // Simulate clicking the "Delete" button
        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        // Assert that deleteTodoList is called, but modal is not closed
        expect(mockDeleteTodoList).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove todo list:", expect.any(Error));

        consoleSpy.mockRestore();
    });

    it("logs error and does not close modal on deleteTask failure", async () => {
        // Mock deleteTask to throw an error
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

        // Simulate clicking the "Delete" button
        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        // Assert that deleteTask is called, but modal is not closed
        expect(mockDeleteTask).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove task:", expect.any(Error));

        consoleSpy.mockRestore();
    });


    it("logs error and does not close modal on deleteSubtask failure", async () => {
        // Mock deleteSubtask to throw an error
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

        // Simulate clicking the "Delete" button
        await fireEvent.click(screen.getByText("Delete"));
        await new Promise((r) => setTimeout(r, 0));

        // Assert that deleteSubtask is called, but modal is not closed
        expect(mockDeleteSubtask).toHaveBeenCalled();
        expect(mockCloseModal).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith("Failed to remove subtask:", expect.any(Error));

        consoleSpy.mockRestore();
    });


});
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import ConfirmDeleteModal from "@/components/ui/modal/ConfirmDeleteModal";

// Mock function for the context
const mockDeleteTodoList = jest.fn();
const mockDeleteTask = jest.fn();
const mockDeleteSubtask = jest.fn();

jest.mock("@/contexts/TodoListContext", () => {
    const mockDeleteTodoList = jest.fn();
    const mockDeleteTask = jest.fn();
    const mockDeleteSubtask= jest.fn();
    return {
        useTodoListsContext: jest.fn().mockReturnValue({
            todoLists: [],
            isLoading: false,
            error: null,
            addSubtaskToTask: jest.fn(),
            deleteSubtask: jest.fn(),
            editSubtask: jest.fn(),
            deleteTodoList: mockDeleteTodoList,
            deletetask: mockDeleteTask,
            deleteSubtask: mockDeleteSubtask
        }),
        TodoListsProvider: ({ children }) => <>{children}</>,
    };
});

// Dummy data
const dummyList = { _id: "list1", listName: "Test List" };

describe("ConfirmDeleteModal", () => {
    const mockCloseModal = jest.fn();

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

        /// Verify if the modal shows up with the correct content
        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(screen.getByText(/Do you really want to delete/)).toBeInTheDocument();
        //false exact as animations interference
        expect(screen.getByText("Test List?", { exact: false })).toBeInTheDocument();

        // Simulate the delete action
        await fireEvent.click(screen.getByText("Delete"));

        // Need to wait for any async operations
        await new Promise(resolve => setTimeout(resolve, 0));

        // Assert that the mock function is called with the correct argument
        expect(mockDeleteTodoList).toHaveBeenCalledWith("list1");
        expect(mockCloseModal).toHaveBeenCalled();
    });
});
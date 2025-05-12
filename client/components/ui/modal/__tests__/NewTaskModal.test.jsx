import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import NewTaskModal from "@/components/ui/modal/NewTaskModal";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import "@testing-library/jest-dom";


// Mock the TodoListsContext to simulate adding a task
jest.mock("@/contexts/TodoListContext", () => ({
    useTodoListsContext: jest.fn(),
}));

describe("NewTaskModal", () => {
    const mockAddTask = jest.fn();
    const mockCloseModal = jest.fn();

    beforeEach(() => {
        useTodoListsContext.mockReturnValue({
            addTask: mockAddTask,
            addSubtaskToTask: jest.fn(),
        });
    });

    it("should render and submit a new task", async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null} // No task means it's for a new task
            />
        );

        // Check that the modal and inputs render
        expect(screen.getByPlaceholderText("Enter task name")).toBeInTheDocument();
        expect(screen.getByText("Add New Task")).toBeInTheDocument();

        // Simulate filling out the form
        fireEvent.change(screen.getAllByPlaceholderText("Select date")[0], {
            target: { value: "2025-12-31" },
        });
        fireEvent.change(screen.getAllByPlaceholderText("Select date")[1], {
            target: { value: "2025-12-31" },
        });

        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "New Task" },
        });


        fireEvent.click(screen.getByText("Add Task")); // Simulate submitting the form

        // Verify the addTask function is called with the correct parameters
        await waitFor(() =>
            expect(mockAddTask).toHaveBeenCalledWith("list-1", expect.objectContaining({
                taskName: "New Task",
                priority: "Medium",
                completed: false,
                description: "",
                startTime: null,
                endTime: null,
                dueDate: null,
            }))
        );

        // Ensure the modal is closed after task is added
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("should not submit if task name is empty", async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null}
            />
        );

        // Simulate clicking the submit button with an empty task name
        fireEvent.click(screen.getByText("Add Task"));

        // Ensure addTask was not called
        expect(mockAddTask).not.toHaveBeenCalled();
    });
});

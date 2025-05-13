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

    afterEach(() => {
        jest.clearAllMocks();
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

    it('should render the modal when isOpen is true', () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null} // No task means it's for a new task
            />
        );

        // Check if modal header is rendered
        expect(screen.getByText('Add New Task')).toBeInTheDocument();

        // Check if task name input is rendered
        expect(screen.getByPlaceholderText('Enter task name')).toBeInTheDocument();

        // Check if modal has "Add Task" button
        expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
    });

    it('should not render the modal when isOpen is false', () => {
        render(
            <NewTaskModal
                isOpen={false}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null} // No task means it's for a new task
            />
        );

        // Ensure the modal does not render
        expect(screen.queryByText('Add New Task')).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Enter task name')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /add task/i })).not.toBeInTheDocument();
    });

    it('should close the modal when overlay is clicked', () => {
        render(

            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null}
            />
        );

        // Simulate clicking on the overlay to close modal
        fireEvent.click(screen.getByTestId('overlay')); // Assuming you add test id for overlay in modal component

        // Check if the mockCloseModal function was called
        expect(mockCloseModal).toHaveBeenCalledTimes(1);
    });

    it('should not submit the form if only required field (task name is empty) and button should be disabled', async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null} // No task means it's for a new task
            />
        );

        // Set task name to an empty string
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "" },
        });

        // Check that the submit button is disabled
        const submitButton = screen.getByRole("button", { name: /add task/i });
        expect(submitButton).toBeDisabled();

        // Simulate clicking the submit button
        fireEvent.click(submitButton);

        // Assert that addTask function was not called
        await waitFor(() => {
            expect(mockAddTask).not.toHaveBeenCalled();
        });
    });

    it('should submit a task without due date or scheduled time', async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null}
            />
        );

        // Simulate entering task name
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "Task Without Date" },
        });

        // Click the Add Task button
        fireEvent.click(screen.getByText("Add Task"));

        // Assert the addTask function is called with the correct parameters
        await waitFor(() =>
            expect(mockAddTask).toHaveBeenCalledWith("list-1", expect.objectContaining({
                taskName: "Task Without Date",
                priority: "Medium",
                completed: false,
                description: "",
                startTime: null,
                endTime: null,
                dueDate: null,
            }))
        );

        // Ensure the modal is closed
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it('should submit a task with default priority if none is selected', async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null}
            />
        );

        // Simulate entering task name
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "Task with Default Priority" },
        });

        // Click the Add Task button
        fireEvent.click(screen.getByText("Add Task"));

        // Assert the addTask function is called with default priority ("Medium")
        await waitFor(() =>
            expect(mockAddTask).toHaveBeenCalledWith("list-1", expect.objectContaining({
                taskName: "Task with Default Priority",
                priority: "Medium",  // Default priority
                completed: false,
                description: "",
                startTime: null,
                endTime: null,
                dueDate: null,
            }))
        );

        // Ensure the modal is closed
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("should handle errors during task submission and not close the modal", async () => {
        // Mock the addTask function to throw an error
        const mockAddTaskWithError = jest.fn().mockRejectedValue(new Error("Network error"));

        useTodoListsContext.mockReturnValue({
            addTask: mockAddTaskWithError,
            addSubtaskToTask: jest.fn(),
        });

        // Mock console.error to capture error logs
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={null} // No task means it's for a new task
            />
        );

        // Fill out the task name and simulate form submission
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "New Task" },
        });

        // Simulate clicking the submit button
        fireEvent.click(screen.getByRole("button", { name: /add task/i }));

        // Wait for the error to be caught
        await waitFor(() => {
            // Verify that the console.error was called with the expected error message
            expect(consoleErrorSpy).toHaveBeenCalledWith("Failed to add task:", expect.any(Error));

            // Ensure that the modal was not closed
            expect(mockCloseModal).not.toHaveBeenCalled();
        });

        // Cleanup spy after test
        consoleErrorSpy.mockRestore();
    });

    it("should add a subtask when task prop is passed", async () => {
        // Mock the addSubtaskToTask function
        const mockAddSubtaskToTask = jest.fn();

        // Pass a task object 
        const taskProp = {
            _id: "task-123",
            originalListId: "list-1",
        };

        // Mock the TodoListsContext to use addSubtaskToTask
        useTodoListsContext.mockReturnValue({
            addTask: jest.fn(),
            addSubtaskToTask: mockAddSubtaskToTask,
        });

        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={taskProp} // Pass the task prop
            />
        );

        // Simulate filling out the subtask name
        fireEvent.change(screen.getByPlaceholderText("Enter subtask name"), {
            target: { value: "New Subtask" },
        });

        // Simulate form submission
        fireEvent.click(screen.getByRole("button", { name: /add task/i }));

        await waitFor(() => {
            // Verify addSubtaskToTask is called with correct parameters
            expect(mockAddSubtaskToTask).toHaveBeenCalledWith(
                "list-1",   // listId passed from task.originalListId
                "task-123", // taskId passed from task._id
                expect.objectContaining({
                    priority: "Medium",
                    completed: false,
                    description: "",
                    startTime: null,
                    endTime: null,
                    dueDate: null,
                })
            );
        });

        // Ensure modal is closed after subtask is added
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("should reset form fields and close modal when cancel button is clicked", () => {
        // Mock the closeModal function
        const mockCloseModal = jest.fn();

        // Render the NewTaskModal with isOpen prop set to true
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
            />
        );

        // Simulate user entering some text in the task name field
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "Test Task" },
        });

        // Verify that the task name input field has been filled
        expect(screen.getByPlaceholderText("Enter task name").value).toBe("Test Task");

        // Simulate clicking the cancel button
        fireEvent.click(screen.getByText("Cancel"));

        // Ensure that the form field is reset (taskName should be empty)
        expect(screen.getByPlaceholderText("Enter task name").value).toBe("");

        // Assert that closeModal was called to close the modal
        expect(mockCloseModal).toHaveBeenCalled();
    });

    it("should allow selecting a different priority", async () => {
        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
            />
        );

        // Simulate filling out the task name
        fireEvent.change(screen.getByPlaceholderText("Enter task name"), {
            target: { value: "High Priority Task" },
        });

        // Simulate selecting a different priority (e.g., "High")
        fireEvent.change(screen.getByTestId("Priority"), {
            target: { value: "High" },
        });

        fireEvent.click(screen.getByText("Add Task"));

        await waitFor(() => {
            expect(mockAddTask).toHaveBeenCalledWith("list-1", expect.objectContaining({
                taskName: "High Priority Task",
                priority: "High",
            }));
        });
    });

    it("logs an error if handleSubmit fails", async () => {
        console.error = jest.fn(); // Mock console.error

        mockAddTask.mockRejectedValueOnce(new Error("Failed to add task"));

        render(<NewTaskModal isOpen={true} closeModal={mockCloseModal} list={{ _id: "list-1" }} />);

        fireEvent.change(screen.getByPlaceholderText("Enter task name"), { target: { value: "Test Task" } });
        fireEvent.click(screen.getByText("Add Task"));

        await waitFor(() => {
            expect(console.error).toHaveBeenCalledWith("Failed to add task:", expect.any(Error));
        });
    });

    it("disables the submit button when the task name is empty", () => {
        render(<NewTaskModal isOpen={true} closeModal={mockCloseModal} list={{ _id: "list-1" }} />);

        const submitButton = screen.getByRole("button", { name: /add task/i });
        expect(submitButton).toBeDisabled();
    });
    it("should log an error if addSubtaskToTask fails", async () => {
        const mockAddSubtaskToTask = jest.fn().mockRejectedValue(new Error("Failed to add subtask"));

        useTodoListsContext.mockReturnValue({
            addTask: jest.fn(),
            addSubtaskToTask: mockAddSubtaskToTask,
        });

        render(
            <NewTaskModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={{ _id: "list-1" }}
                task={{ _id: "task-1" }}
            />
        );

        fireEvent.change(screen.getByPlaceholderText("Enter subtask name"), { target: { value: "New Subtask" } });
        fireEvent.click(screen.getByText("Add Task"));

        await waitFor(() => {
            expect(console.error).toHaveBeenCalledWith("Failed to add task:", expect.any(Error));
        });
    });
});

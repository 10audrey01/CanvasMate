import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SubtaskDropdownSection from "@/components/ui/task/SubtaskSection";
import "@testing-library/jest-dom";

//Mock the useTodoListContext
const mockEditSubtask = jest.fn();
jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: () => ({
    editTask: jest.fn(),
    editSubtask: mockEditSubtask,
  }),
}));

// Mock the useDragContext
jest.mock("@/contexts/DragContext", () => ({
  useDragContext: () => ({ isDragging: { current: false } }),
}));

describe("SubtaskSection Component", () => {
  const mockTask = {
    _id: "2",
    taskName: "Test Task",
    originalListId: "1",
    subtasks: [
      {
        _id: "3",
        name: "Test Subtask",
        completed: false,
      },
    ],
  };

  const mockTaskWithoutListId = {
    _id: "2",
    taskName: "Test Task",
    subtasks: [
      {
        _id: "3",
        name: "Test Subtask",
        completed: false,
      },
    ],
  };

  const mockList = {
    _id: "1",
  };

  it("renders the subtask name", () => {
    render(<SubtaskDropdownSection task={mockTask} />);
    expect(screen.getByText("Test Subtask")).toBeInTheDocument();
  });

  it("renders the add subtask button", () => {
    render(<SubtaskDropdownSection task={mockTask} />);
    expect(screen.getByText("Add Subtask")).toBeInTheDocument();
  });

  it("dispatches subtask completion state when checkbox is clicked", () => {
    render(<SubtaskDropdownSection task={mockTask} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(mockEditSubtask).toHaveBeenCalledWith(
      "1",
      "2",
      {
        _id: "3",
        name: "Test Subtask",
        completed: false,
      },
      {
        completed: true,
      }
    );
  });

  it("uses the list ID from the list if originalListId is not present", () => {
    render(
      <SubtaskDropdownSection task={mockTaskWithoutListId} list={mockList} />
    );
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(mockEditSubtask).toHaveBeenCalledWith(
      "1",
      "2",
      {
        _id: "3",
        name: "Test Subtask",
        completed: false,
      },
      {
        completed: true,
      }
    );
  });

  it("logs an error if editSubtask fails", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockEditSubtask.mockRejectedValue(new Error("Network error"));

    render(<SubtaskDropdownSection task={mockTask} />);
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error updating subtask:",
        expect.any(Error)
      );
    });

    consoleErrorSpy.mockRestore();
  });

  it("opens NewSubtaskModal when the add button is clicked", () => {
    render(<SubtaskDropdownSection task={mockTask} />);
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const addButton = screen.getByText("Add Subtask");
    fireEvent.click(addButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
  });

  it("closes overview modal when anywhere outside the modal is clicked", async () => {
    render(<SubtaskDropdownSection task={mockTask} />);
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const addButton = screen.getByText("Add Subtask");
    fireEvent.click(addButton); //first open the modal
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
    const overlay = screen.getByTestId("overlay");
    fireEvent.click(overlay);
    // wait for animation to finish and modal to be removed
    await waitFor(() =>
      expect(screen.queryByTestId("overlay")).not.toBeInTheDocument()
    );
  });
});

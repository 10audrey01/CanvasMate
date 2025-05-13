import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import formatDate from "@/lib/formatDate";
import UserTask from "../UserTask";

jest.mock("@/lib/formatDate", () => jest.fn());

// Mock the useDragContext
jest.mock("@/contexts/DragContext", () => ({
  useDragContext: () => ({ isDragging: { current: false } }),
}));

// Mock SubtaskDropdownSection to avoid rendering complexity
jest.mock("@/components/ui/task/SubtaskSection", () => () => (
  <div data-testid="subtask-dropdown-section" />
));

//Mock the useTodoListContext
jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: () => ({ editTask: jest.fn(), editSubtask: jest.fn() }),
}));

describe("UserTask Component", () => {
  const mockTask = {
    name: "Test Task",
    completed: true,
    dueDate: "2023-10-10T12:00:00Z",
    priority: "Medium",
    startTime: "2023-10-10T08:00:00Z",
    endTime: "2023-10-10T10:00:00Z",
    subtasks: [],
  };

  const mockList = {}; // if needed for SubtaskDropdownSection

  beforeEach(() => {
    // Mock the formatDate function to return a specific date
    formatDate.mockImplementation((date) => {
      if (date == "2023-10-10T12:00:00Z") {
        return "Fri, Apr 18, 23:59";
      } else if (date == "2023-10-10T08:00:00Z") {
        return "Start: Fri, Apr 18, 21:59";
      } else if (date == "2023-10-10T10:00:00Z") {
        return "End: Fri, Apr 18, 22:59";
      }
      return null;
    });
  });

  it("renders the task name", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Test Task")).toBeInTheDocument();
  });

  it("renders the due date formatted correctly", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Fri, Apr 18, 23:59")).toBeInTheDocument();
  });

  it("renders the start time formatted correctly", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText(/Start: Fri, Apr 18, 21:59/)).toBeInTheDocument();
  });

  it("renders the end time formatted correctly", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText(/End: Fri, Apr 18, 22:59/)).toBeInTheDocument();
  });

  it("renders the priority badge", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText(/Medium/)).toBeInTheDocument();
  });

  it("renders the checkbox as checked when completed is true", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("toggles the checkbox state when clicked", () => {
    const mockOnToggle = jest.fn();
    render(
      <UserTask task={mockTask} onToggle={mockOnToggle} list={mockList} />
    );
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(mockOnToggle).toHaveBeenCalledWith(mockTask, false);
    expect(checkbox).not.toBeChecked();
  });

  it("renders the Subtasks button", () => {
    render(<UserTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Subtasks")).toBeInTheDocument();
  });

  it("toggles the subtasks dropdown when the button is clicked", () => {
    render(<UserTask task={mockTask} list={mockList} />);

    const subtasksButton = screen.getByText("Subtasks");
    fireEvent.click(subtasksButton);

    // Verify that the subtasks dropdown is visible
    const subtaskDropdown = screen.getByTestId("subtask-dropdown-section");
    expect(subtaskDropdown).toBeInTheDocument();
  });

  it("opens overview modal when the info button is clicked", () => {
    render(<UserTask task={mockTask} list={mockList} />);

    const infoButton = screen.getByTestId("info-button");
    fireEvent.click(infoButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
  });

  it("closes overview modal when click outside modal", async () => {
    render(<UserTask task={mockTask} list={mockList} />);

    const infoButton = screen.getByTestId("info-button");
    fireEvent.click(infoButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
    const overlay = screen.getByTestId("overlay");
    fireEvent.click(overlay);
    // wait for animation to finish and modal to be removed
    await waitFor(() =>
      expect(screen.queryByTestId("overlay")).not.toBeInTheDocument()
    );
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import formatDate from "@/lib/formatDate";
import CanvasTask from "../CanvasTask";

jest.mock("@/lib/formatDate", () => jest.fn());

// Mock the useDragContext
jest.mock("@/contexts/DragContext", () => ({
  useDragContext: () => ({ isDragging: { current: false } }),
}));

// Mock the CanvasLogo with a test id
jest.mock("@/components/ui/CanvasLogo", () => () => (
  <div data-testid="canvas-logo" />
));

// Mock SubtaskDropdownSection to avoid rendering complexity
jest.mock("@/components/ui/task/SubtaskSection", () => () => (
  <div data-testid="subtask-dropdown-section" />
));

describe("CanvasTask Component", () => {
  const mockTask = {
    taskName: "Test Task",
    completed: true,
    dueDate: "2023-10-10T12:00:00Z",
    pointsPossible: 10,
  };

  const mockList = {}; // if needed for SubtaskDropdownSection

  beforeEach(() => {
    formatDate.mockReturnValue("Fri, Apr 18, 23:59");
  });

  it("renders the task name", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Test Task")).toBeInTheDocument();
  });

  it("renders the due date formatted correctly", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Fri, Apr 18, 23:59")).toBeInTheDocument();
  });

  it("renders the points possible", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    expect(screen.getByText("10 pts")).toBeInTheDocument();
  });

  it("renders the checkbox as checked when completed is true", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("renders the checkbox as disabled", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeDisabled();
  });

  it("renders the CanvasLogo component", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    const logo = screen.getByTestId("canvas-logo");
    expect(logo).toBeInTheDocument();
  });

  it("renders the Subtasks button", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);
    expect(screen.getByText("Subtasks")).toBeInTheDocument();
  });

  it("toggles the subtasks dropdown when the button is clicked", () => {
    render(<CanvasTask task={mockTask} list={mockList} />);

    const subtasksButton = screen.getByText("Subtasks");
    fireEvent.click(subtasksButton);

    // Verify that the subtasks dropdown is visible
    const subtaskDropdown = screen.getByTestId("subtask-dropdown-section");
    expect(subtaskDropdown).toBeInTheDocument();
  });
});

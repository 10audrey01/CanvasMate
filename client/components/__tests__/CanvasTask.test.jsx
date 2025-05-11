import { render, screen } from "@testing-library/react";
import { getByRole, getByText } from "@testing-library/jest-dom";
import formatDate from "@/lib/formatDate";
import CanvasTask from "../ui/task/CanvasTask";

jest.mock("@/lib/formatDate", () => jest.fn());

jest.mock("@/contexts/TodoListContext", () => {
  return {
    useTodoListsContext: jest.fn().mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: null,
      addSubtaskToTask: jest.fn(), 
      deleteSubtask: jest.fn(), 
      editSubtask: jest.fn()
    }),
    TodoListsProvider: ({ children }) => <>{children}</>,
  };
});

describe("CanvasTask Component", () => {
  const mockTask = {
    taskName: "Test Task",
    completed: true,
    due_at: "2023-10-10T12:00:00Z",
    pointsPossible: 10,
  };

  beforeEach(() => {
    formatDate.mockReturnValue("Fri, Apr 18, 23:59");
  });

  it("renders the task name", () => {
    render(<CanvasTask task={mockTask} />);
    expect(screen.getByText("Test Task")).toBeInTheDocument();
  });

  it("renders the due date formatted correctly", () => {
    render(<CanvasTask task={mockTask} />);
    expect(screen.getByText("Fri, Apr 18, 23:59")).toBeInTheDocument();
  });

  it("renders the points possible", () => {
    render(<CanvasTask task={mockTask} />);
    expect(screen.getByText("10 pts")).toBeInTheDocument();
  });

  it("renders the checkbox as checked when has_submitted_submissions is true", () => {
    render(<CanvasTask task={mockTask} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("renders the checkbox as disabled", () => {
    render(<CanvasTask task={mockTask} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeDisabled();
  });

  it("renders the CanvasLogo component", () => {
    render(<CanvasTask task={mockTask} />);
    const logo = screen.getByTestId("canvas-logo");
    expect(logo).toBeInTheDocument();
  });
});

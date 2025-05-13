import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SubtaskItem from "../SubtaskItem";
import formatDate from "@/lib/formatDate";

jest.mock("@/lib/formatDate", () => jest.fn());

// Mock the useDragContext
jest.mock("@/contexts/DragContext", () => ({
  useDragContext: () => ({ isDragging: { current: false } }),
}));

//Mock the useTodoListContext
jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: () => ({ editTask: jest.fn(), editSubtask: jest.fn() }),
}));

describe("SubtaskItem Component", () => {
  const mockSubtask = {
    name: "Test Subtask",
    completed: true,
    dueDate: "2023-10-10T12:00:00Z",
    priority: "Medium",
    startTime: "2023-10-10T08:00:00Z",
    endTime: "2023-10-10T10:00:00Z",
  };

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

  it("renders the subtask name", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.getByText("Test Subtask")).toBeInTheDocument();
  });

  it("renders the due date formatted correctly", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.getByText("Fri, Apr 18, 23:59")).toBeInTheDocument();
  });

  it("renders the start time formatted correctly", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.getByText(/Start: Fri, Apr 18, 21:59/)).toBeInTheDocument();
  });

  it("renders the end time formatted correctly", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.getByText(/End: Fri, Apr 18, 22:59/)).toBeInTheDocument();
  });

  it("renders the priority badge", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.getByText(/Medium/)).toBeInTheDocument();
  });

  it("renders the checkbox as checked when completed is true", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("toggles the checkbox state when clicked", () => {
    const mockOnToggle = jest.fn();
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={mockOnToggle}
        list={{}}
        task={{}}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(mockOnToggle).toHaveBeenCalledWith(mockSubtask, true);
    expect(checkbox).not.toBeChecked();
  });

  it("opens overview modal when the info button is clicked", () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const infoButton = screen.getByRole("button");
    fireEvent.click(infoButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
  });

  it("closes overview modal when anywhere outside the modal is clicked", async () => {
    render(
      <SubtaskItem
        subtask={mockSubtask}
        onToggle={() => {}}
        list={{}}
        task={{}}
      />
    );
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const infoButton = screen.getByRole("button");
    fireEvent.click(infoButton); //first open the modal
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
    const overlay = screen.getByTestId("overlay");
    fireEvent.click(overlay);
    // wait for animation to finish and modal to be removed
    await waitFor(() =>
        expect(screen.queryByTestId("overlay")).not.toBeInTheDocument()
    );
  });
});

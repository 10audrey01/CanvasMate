import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import TaskList from "../TaskList";

jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: jest.fn(() => ({
    editTask: jest.fn(),
  })),
}));

jest.mock("@/contexts/DragContext", () => ({
  useDragContext: () => ({ isDragging: { current: false } }),
}));

jest.mock("react-spinners", () => ({
  ClipLoader: jest.fn(() => <div data-testid="clip-loader" />),
}));

jest.mock("../CompleteTaskSection", () =>
  jest.fn(() => <div data-testid="complete-task-section" />)
);
jest.mock("../../task/CanvasTask", () =>
  jest.fn(() => <div data-testid="canvas-task">Canvas Task</div>)
);
jest.mock("../../task/UserTask", () =>
  jest.fn(() => <div data-testid="user-task">User Task</div>)
);

describe("TaskList Component", () => {
  const mockTasks = [
    { _id: "1", type: "canvas", name: "Canvas Task 1", completed: false },
    { _id: "2", type: "user", name: "User Task 1", completed: false },
    { _id: "3", type: "canvas", name: "Canvas Task 2", completed: true },
    { _id: "4", type: "user", name: "User Task 2", completed: true },
  ];

  const mockList = {
    _id: "list1",
    listName: "Test List",
    colour: "#ffffff",
  };

  it("renders only incomplete tasks in the main section", () => {
    render(
      <TaskList
        list={mockList}
        tasks={mockTasks}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    const canvasTasks = screen.getAllByTestId("canvas-task");
    const userTasks = screen.getAllByTestId("user-task");

    expect(canvasTasks).toHaveLength(1); // Only one incomplete canvas task
    expect(userTasks).toHaveLength(1); // Only one incomplete user task
  });

  it("passes only completed tasks to the CompleteTaskSection", () => {
    const mockCompleteTaskSection = require("../CompleteTaskSection");

    render(
      <TaskList
        list={mockList}
        tasks={mockTasks}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    const passedProps = mockCompleteTaskSection.mock.calls[0][0];

    // Expect only the two completed tasks to be passed
    expect(passedProps.tasks).toEqual([
      { _id: "3", type: "canvas", name: "Canvas Task 2", completed: true },
      { _id: "4", type: "user", name: "User Task 2", completed: true },
    ]);
  });

  it("renders 'No tasks!' when there are no tasks", () => {
    render(
      <TaskList
        list={mockList}
        tasks={[]}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    expect(screen.getByText("No tasks!")).toBeInTheDocument();
  });

  it("renders a loading spinner when tasks are loading", () => {
    render(
      <TaskList
        list={mockList}
        tasks={[]}
        isLoadingTasks={true}
        isAggregated={false}
      />
    );

    expect(screen.getByTestId("clip-loader")).toBeInTheDocument();
  });

  it("toggles the completed tasks section when the button is clicked", () => {
    render(
      <TaskList
        list={mockList}
        tasks={mockTasks}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    const toggleButton = screen.getByText("Completed");
    fireEvent.click(toggleButton);

    const completeTaskSection = screen.getByTestId("complete-task-section");
    expect(completeTaskSection).toBeInTheDocument();
  });

  it("calls scrollIntoView on completed section after toggle", () => {
    jest.useFakeTimers(); // Control the setTimeout

    // Mock scrollIntoView globally before render
    const scrollIntoViewMock = jest.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

    render(
      <TaskList
        list={mockList}
        tasks={mockTasks}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    // Find and click the "Completed" button to open the section
    const toggleButton = screen.getByText("Completed");
    fireEvent.click(toggleButton);

    // Get the section that would be scrolled into view
    const completeSection = screen.getByTestId("complete-task-section");

    // Fast-forward the timer to trigger the useEffect timeout
    jest.advanceTimersByTime(300);

    // Assert that scrollIntoView was called with expected options
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });

    jest.useRealTimers(); // Cleanup
  });
});

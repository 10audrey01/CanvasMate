import {
  render,
  screen,
  fireEvent,
  act,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import TaskList from "../TaskList";

const mockEditTask = jest.fn();
const mockEditList = jest.fn();
jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: jest.fn(() => ({
    editTask: mockEditTask,
    editTodoList: mockEditList,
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

// Mock the colour picker to simulate color selection
jest.mock("antd", () => {
  const actualAntd = jest.requireActual("antd");

  return {
    ...actualAntd,
    ColorPicker: ({ onChangeComplete, children }) => (
      <div
        data-testid="mock-colour-picker"
        onClick={() => onChangeComplete("#123456")}
      >
        {children}
      </div>
    ),
  };
});

describe("TaskList Component", () => {
  const mockTasks = [
    {
      _id: "1",
      type: "canvas",
      name: "Canvas Task 1",
      completed: false,
      subtasks: [],
    },
    {
      _id: "2",
      type: "user",
      name: "User Task 1",
      completed: false,
      subtasks: [],
    },
    {
      _id: "3",
      type: "canvas",
      name: "Canvas Task 2",
      completed: true,
      subtasks: [],
    },
    {
      _id: "4",
      type: "user",
      name: "User Task 2",
      completed: true,
      subtasks: [],
    },
  ];

  const mockSingleTask = [
    {
      _id: "1",
      type: "custom",
      name: "Canvas Task 1",
      completed: false,
      subtasks: [],
    },
  ];

  const mockSingleTaskWithListId = [
    {
      _id: "1",
      type: "custom",
      name: "Canvas Task 1",
      completed: false,
      subtasks: [],
      originalListId: "list1",
    },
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
      {
        _id: "3",
        type: "canvas",
        name: "Canvas Task 2",
        completed: true,
        subtasks: [],
      },
      {
        _id: "4",
        type: "user",
        name: "User Task 2",
        completed: true,
        subtasks: [],
      },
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

  it("dispatches subtask completion state when checkbox is clicked", async () => {
    render(
      <TaskList
        list={mockList}
        tasks={mockTasks}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
    await act(async () => {
      fireEvent.click(checkbox);
    });
    expect(checkbox).toBeChecked();
    expect(mockEditTask).toHaveBeenCalledWith("list1", "2", {
      completed: true,
    });
  });

  it("uses the list ID from the task if originalListId is present", async () => {
    render(
      <TaskList
        list={[]}
        tasks={mockSingleTaskWithListId}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    await act(async () => {
      fireEvent.click(checkbox);
    });
    expect(checkbox).toBeChecked();
    expect(mockEditTask).toHaveBeenCalledWith("list1", "1", {
      completed: true,
    });
  });

  it("logs an error if editTask fails", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockEditTask.mockRejectedValue(new Error("Network error"));

    render(
      <TaskList
        list={mockList}
        tasks={mockSingleTask}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error adding updating task:",
        expect.any(Error)
      );
    });

    consoleErrorSpy.mockRestore();
  });

  it("dispatchs list colour change when color is selected", async () => {
    render(
      <TaskList
        list={mockList}
        tasks={mockSingleTask}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );

    const colourPicker = screen.getByTestId("mock-colour-picker");
    fireEvent.click(colourPicker);

    expect(mockEditList).toHaveBeenCalledWith("list1", {
      colour: "#123456",
    });
  });

  it("logs an error if editTodoList fails", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockEditList.mockRejectedValue(new Error("Network error"));

    render(
      <TaskList
        list={mockList}
        tasks={mockSingleTask}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    const colourPicker = screen.getByTestId("mock-colour-picker");
    fireEvent.click(colourPicker);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error adding updating task:",
        expect.any(Error)
      );
    });

    consoleErrorSpy.mockRestore();
  });

  it("opens NewTaskModal when the add button is clicked", () => {
    render(
      <TaskList
        list={mockList}
        tasks={[]}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const addButton = screen.getByTestId("add-task-button");
    fireEvent.click(addButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
  });

  it("closes NewTaskModal when click outside of modal", async () => {
    render(
      <TaskList
        list={mockList}
        tasks={[]}
        isLoadingTasks={false}
        isAggregated={false}
      />
    );
    expect(screen.queryByTestId("overlay")).not.toBeInTheDocument();
    const addButton = screen.getByTestId("add-task-button");
    fireEvent.click(addButton);
    expect(screen.getByTestId("overlay")).toBeInTheDocument();
    const overlay = screen.getByTestId("overlay");
    fireEvent.click(overlay);
    // wait for animation to finish and modal to be removed
    await waitFor(() =>
      expect(screen.queryByTestId("overlay")).not.toBeInTheDocument()
    );
  });
});

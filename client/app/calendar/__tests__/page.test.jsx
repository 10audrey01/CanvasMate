import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import CalendarPage from "../page";
import { useTodoListsContext } from "@/contexts/TodoListContext"; // Adjust path

// --- Mocks ---

// Mock react-toastify
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
  },
  ToastContainer: jest.fn(() => <div data-testid="toast-container" />), // Mock ToastContainer if it's rendered by your app root
}));

// Mock antd Popover
jest.mock("antd", () => {
  const antd = jest.requireActual("antd");
  return {
    ...antd,
    Popover: jest.fn(({ children, title, content }) => (
      <div
        data-testid="mock-popover"
        data-title={typeof title === "string" ? title : "mock-title-complex"}
      >
        {children}
        {/* Render content immediately for testing, or provide a way to trigger it */}
        <div data-testid="mock-popover-content">
          {typeof content === "function" ? content() : content}
        </div>
      </div>
    )),
  };
});

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  CalendarClock: jest.fn((props) => (
    <svg data-testid="icon-calendar-clock" {...props} />
  )),
}));

// Mock FullCalendar
const mockFullCalendarProps = jest.fn();
jest.mock("@fullcalendar/react", () => (props) => {
  // Capture props passed to FullCalendar
  mockFullCalendarProps(props);

  // Simulate rendering some events if provided, useful for checking basic rendering
  const eventContent =
    props.eventContent || ((eventInfo) => <div>{eventInfo.event.title}</div>);

  return (
    <div data-testid="mock-fullcalendar">
      FullCalendar Mock
      {/* Render simplified representations of events for testing */}
      {props.events?.map((event, index) => (
        <div
          key={`${event.id || index}-${event.title}`}
          data-testid={`fc-event-${event.title.replace(/\s+/g, "-")}`}
        >
          {eventContent({
            event,
            el: document.createElement("div"),
            view: { type: "dayGridMonth" },
          })}
        </div>
      ))}
    </div>
  );
});

// Mock FullCalendar plugins
jest.mock("@fullcalendar/daygrid", () => ({}));
jest.mock("@fullcalendar/timegrid", () => ({}));
jest.mock("@fullcalendar/interaction", () => ({}));

// Mock react-spinners
jest.mock("react-spinners", () => ({
  ClipLoader: jest.fn((props) => (
    <div data-testid="clip-loader" {...props}>
      Loading...
    </div>
  )),
}));

// Mock framer-motion
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children, layout, ...props }) => (
      <div data-testid="motion-div" {...props}>
        {children}
      </div>
    ),
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

// Mock internal components
jest.mock("@/components/ui/ProtectedUserRoute", () => ({ children }) => (
  <div data-testid="protected-route">{children}</div>
));
jest.mock("@/components/ui/task/PriorityBadge", () => ({ priority }) => (
  <div data-testid="priority-badge">Priority: {priority}</div>
));
jest.mock("@/components/ui/task/Badge", () => ({ icon, value }) => (
  <div data-testid="badge">
    {icon}
    {value}
  </div>
));
jest.mock("@/components/ui/CanvasLogo", () => (props) => (
  <div data-testid="canvas-logo" {...props}>
    CanvasLogo
  </div>
));

// Mock Sidebar - capture props and provide way to interact
const mockSidebarProps = jest.fn();
jest.mock("@/components/ui/sidebar/Sidebar", () => (props) => {
  mockSidebarProps(props);
  return (
    <div data-testid="mock-sidebar">
      Sidebar Mock
      <button onClick={() => props.handleAddTodoList("New List from Sidebar")}>
        Add List
      </button>
      {props.lists?.map((list) => (
        <button key={list._id} onClick={() => props.handleToggleViewing(list)}>
          Toggle {list.listName}
        </button>
      ))}
    </div>
  );
});

// Mock the to-do list context
jest.mock("@/contexts/TodoListContext", () => ({
  useTodoListsContext: jest.fn(),
}));

// Helper to provide default mock context values
const getMockContextValue = (overrides = {}) => ({
  todoLists: [],
  isLoading: false,
  error: null,
  editTask: jest.fn().mockResolvedValue({}),
  editSubtask: jest.fn().mockResolvedValue({}),
  editTodoList: jest.fn().mockResolvedValue({}),
  addTodoList: jest.fn().mockResolvedValue({}),
  handleToggleViewing: jest.fn(),
  ...overrides,
});

// --- Tests ---
describe("CalendarPage", () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    useTodoListsContext.mockReturnValue(getMockContextValue());

    // Mock useRef
    const mockRef = { current: document.createElement("div") };
    jest.spyOn(React, "useRef").mockReturnValue(mockRef);
  });

  test("renders loading state", () => {
    useTodoListsContext.mockReturnValue(
      getMockContextValue({ isLoading: true })
    );
    render(<CalendarPage />);

    // Check if the loading spinner is displayed
    expect(screen.getByTestId("clip-loader")).toBeInTheDocument();
  });

  test("renders error state", () => {
    const errorMessage = "Failed to fetch data";
    useTodoListsContext.mockReturnValue(
      getMockContextValue({ error: { message: errorMessage } })
    );
    render(<CalendarPage />);

    // Check if the error message is displayed
    expect(screen.getByText(`Error: ${errorMessage}`)).toBeInTheDocument();
  });

  test("renders calendar with no events when todoLists is empty", () => {
    render(<CalendarPage />);
    expect(screen.getByTestId("mock-fullcalendar")).toBeInTheDocument();
    expect(screen.getByTestId("mock-sidebar")).toBeInTheDocument();

    // Check that FullCalendar received an empty events array
    expect(mockFullCalendarProps).toHaveBeenCalledWith(
      expect.objectContaining({ events: [] })
    );
  });

  const mockTask1 = {
    _id: "task1",
    taskName: "First Task",
    dueDate: "2025-05-20T10:00:00.000Z",
    priority: "High",
    description: "This is the first task",
    type: "normal",
    subtasks: [],
  };

  const mockTask2 = {
    _id: "task2",
    taskName: "Second Task",
    dueDate: "2025-05-21T14:00:00.000Z",
    priority: "Medium",
    description: "This is the second task",
    type: "normal",
    subtasks: [],
  };

  const mockTask1WithSubtask = {
    _id: "task1-with-subtask",
    taskName: "First Task With Subtask",
    dueDate: "2025-05-21T14:00:00.000Z",
    priority: "Medium",
    description: "This is the first task with a subtask",
    type: "normal",
    subtasks: [
      {
        _id: "subtask_of_task2",
        name: "Subtask For Second Task",
        dueDate: "2025-05-22T10:00:00.000Z",
        priority: "Low",
        description: "A subtask for the second task.",
        isCompleted: false,
      },
      // Add more subtasks here if needed for testing various subtask scenarios
      {
        _id: "subtask_completed_for_task2",
        name: "Completed Subtask For Task 2",
        dueDate: "2025-05-23T11:00:00.000Z",
        priority: "High",
        description: "A completed subtask.",
        isCompleted: true, // This one should not appear as an event
      },
    ],
    isCompleted: false,
  };

  test("renders one task from one list on the calendar", () => {
    // Mock a list with one task
    const mockList = {
      _id: "list1",
      listName: "Test List",
      colour: "#ff0000",
      isViewing: true,
      tasks: [mockTask1],
    };

    // Mock the context to provide a list with one task
    useTodoListsContext.mockReturnValue({
      todoLists: [mockList],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    // Check if the task appears on the calendar
    expect(screen.getByText(/First Task/)).toBeInTheDocument();
  });

  test("renders sub-tasks and tasks from one list on the calendar", () => {
    // Mock a list with multiple tasks, one of which has a subtask
    const mockList = {
      _id: "list1",
      listName: "Test List",
      colour: "#ff0000",
      isViewing: true,
      tasks: [mockTask1, mockTask2, mockTask1WithSubtask],
    };

    useTodoListsContext.mockReturnValue({
      todoLists: [mockList],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    expect(screen.getByTestId("mock-fullcalendar")).toBeInTheDocument();

    expect(screen.getByTestId("fc-event-First-Task")).toBeInTheDocument();
    expect(screen.getByTestId("fc-event-Second-Task")).toBeInTheDocument();
    expect(
      screen.getByTestId("fc-event-First-Task-With-Subtask")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("fc-event-Subtask-For-Second-Task")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("fc-event-Completed-Subtask-For-Task-2")
    ).toBeInTheDocument();

    const fcProps = mockFullCalendarProps.mock.calls[1][0];

    // Check that the events prop contains the expected number of events
    // 3 tasks + 2 subtasks = 5 events should be rendered
    expect(fcProps.events.length).toBe(5);
  });
});

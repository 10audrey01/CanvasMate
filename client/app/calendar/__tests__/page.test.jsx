import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { toast } from "react-toastify";
import CalendarPage from "../page";
import { useTodoListsContext } from "@/contexts/TodoListContext"; // Adjust path

// --- Mocks ---
// Mock dependencies
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
  },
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
  const updatedProps = { ...props, timeZone: "Pacific/Auckland" }; // Explicitly set timezone to NZ time
  mockFullCalendarProps(updatedProps);

  // Simulate rendering some events if provided, useful for checking basic rendering
  const eventContent =
    updatedProps.eventContent ||
    ((eventInfo) => <div>{eventInfo.event.title}</div>);

  return (
    <div data-testid="mock-fullcalendar">
      FullCalendar Mock
      {/* Render simplified representations of events for testing */}
      {updatedProps.events?.map((event, index) => (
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

// Move task definitions outside of the tests for reusability
const mockTask1 = {
  _id: "task1",
  taskName: "First Task",
  dueDate: "2025-05-20T10:00:00.000Z",
  priority: "High",
  description: "This is the first task",
  type: "custom",
  subtasks: [],
};

const mockTask2 = {
  _id: "task2",
  taskName: "Second Task",
  dueDate: "2025-05-21T14:00:00.000Z",
  priority: "Medium",
  description: "This is the second task",
  type: "canvas",
  subtasks: [],
};

const mockTask1WithSubtask = {
  _id: "task1-with-subtask",
  taskName: "First Task With Subtask",
  dueDate: "2025-05-21T14:00:00.000Z",
  priority: "Medium",
  description: "This is the first task with a subtask",
  type: "custom",
  subtasks: [
    {
      _id: "subtask_of_task1-with-subtask",
      name: "Subtask For First Task With Subtask",
      dueDate: "2025-05-22T10:00:00.000Z",
      priority: "Low",
      description: "A subtask for the second task.",
      isCompleted: false,
    },
    {
      _id: "subtask_completed_for_task1-with-subtask",
      name: "Completed Subtask For First Task With Subtask",
      dueDate: "2025-05-23T11:00:00.000Z",
      priority: "High",
      description: "A completed subtask.",
      isCompleted: true,
    },
  ],
  isCompleted: false,
};

const mockTask2WithSubtask = {
  _id: "task2-with-subtask",
  taskName: "Second Task With Subtask",
  dueDate: "2025-07-21T14:00:00.000Z",
  priority: "Medium",
  description: "This is the second task with a subtask",
  type: "custom",
  subtasks: [
    {
      _id: "subtask_of_task1-with-subtask",
      name: "Subtask For Second Task With Subtask",
      dueDate: "2025-13-22T10:00:00.000Z",
      priority: "Low",
      description: "A subtask for the second task with subtask.",
      isCompleted: false,
    },
    {
      _id: "subtask_completed_for_task2-with-subtask",
      name: "Completed Subtask For Task 2 With Subtask",
      dueDate: "2025-05-23T11:00:00.000Z",
      priority: "High",
      description: "A completed subtask for the second task with subtask.",
      isCompleted: true,
    },
  ],
  isCompleted: false,
};

// Mock a list with one task
const mockList1 = {
  _id: "list1",
  listName: "Test List 1",
  colour: "#ff0000",
  isViewing: true,
  tasks: [mockTask1],
};

// Mock a list with multiple tasks, one of which has a subtask
const mockList2 = {
  _id: "list2",
  listName: "Test List 2",
  colour: "#ff0000",
  isViewing: true,
  tasks: [mockTask1, mockTask2, mockTask1WithSubtask],
};

const mockList3 = {
  _id: "list3",
  listName: "Test List 3",
  colour: "#ff0000",
  isViewing: true,
  tasks: [mockTask1],
};

const mockList4 = {
  _id: "list4",
  listName: "Test List 4",
  colour: "#00ff00",
  isViewing: true,
  tasks: [mockTask2, mockTask2WithSubtask],
};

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

  test("renders one task from one list on the calendar", () => {
    // Mock the context to provide a list with one task
    useTodoListsContext.mockReturnValue({
      todoLists: [mockList1],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    // Check if the task appears on the calendar
    expect(screen.getByText(/First Task/)).toBeInTheDocument();
  });

  test("renders sub-tasks and tasks from one list on the calendar", () => {
    useTodoListsContext.mockReturnValue({
      todoLists: [mockList2],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    // Check if the tasks and subtasks appear on the calendar
    expect(screen.getByTestId("mock-fullcalendar")).toBeInTheDocument();

    // Check if the tasks and subtasks are rendered
    expect(screen.getByTestId("fc-event-First-Task")).toBeInTheDocument();
    expect(screen.getByTestId("fc-event-Second-Task")).toBeInTheDocument();
    expect(
      screen.getByTestId("fc-event-First-Task-With-Subtask")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("fc-event-Subtask-For-First-Task-With-Subtask")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId(
        "fc-event-Completed-Subtask-For-First-Task-With-Subtask"
      )
    ).toBeInTheDocument();

    const fcProps = mockFullCalendarProps.mock.calls[1][0];

    // Check that the events prop contains the expected number of events
    // 3 tasks + 2 subtasks = 5 events should be rendered
    expect(fcProps.events.length).toBe(5);
  });

  test("renders multiple lists on the calendar", () => {
    useTodoListsContext.mockReturnValue({
      todoLists: [mockList3, mockList4],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    // Check if tasks from both lists appear on the calendar
    expect(screen.getByTestId("fc-event-First-Task")).toBeInTheDocument();
    expect(screen.getByTestId("fc-event-Second-Task")).toBeInTheDocument();
  });

  test("does not render events for lists that are not being viewed", () => {
    const mockList1 = {
      _id: "list1",
      listName: "Test List 1",
      colour: "#ff0000",
      isViewing: true,
      tasks: [mockTask1],
    };

    // List that should not be viewed
    const mockList2 = {
      _id: "list2",
      listName: "Test List 2",
      colour: "#00ff00",
      isViewing: false,
      tasks: [mockTask2],
    };

    useTodoListsContext.mockReturnValue({
      todoLists: [mockList1, mockList2],
      isLoading: false,
      error: null,
    });

    render(<CalendarPage />);

    // Check if only tasks from the viewed list appear on the calendar
    expect(screen.getByTestId("fc-event-First-Task")).toBeInTheDocument();
    expect(
      screen.queryByTestId("fc-event-Second-Task")
    ).not.toBeInTheDocument();
  });

  test("when adding a to do list, handleAddTodoList calls context addTodoList and toasts success", async () => {
    const mockAddTodoList = jest.fn().mockResolvedValue({});
    useTodoListsContext.mockReturnValue(
      getMockContextValue({ addTodoList: mockAddTodoList })
    );
    render(<CalendarPage />);

    // Simulate sidebar interaction
    // Our mock sidebar renders a button that directly calls handleAddTodoList
    fireEvent.click(screen.getByText("Add List"));

    await waitFor(() => {
      expect(mockAddTodoList).toHaveBeenCalledWith("New List from Sidebar");
    });

    // Check if success toast was shown
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "List added successfully! You can add tasks in the tasks page.",
        expect.any(Object)
      );
    });
  });

  test("when toggling to-do lists in the side bar, handleToggleViewing calls context editTodoList", async () => {
    const mockEditTodoList = jest.fn().mockResolvedValue({});

    let mockLists = [mockList1, mockList2, mockList3, mockList4];

    useTodoListsContext.mockReturnValue(
      getMockContextValue({
        todoLists: [mockList1, mockList2, mockList3, mockList4],
        editTodoList: mockEditTodoList,
      })
    );

    render(<CalendarPage />);

    // Simulate sidebar interaction for the first list
    fireEvent.click(screen.getByText(`Toggle ${mockLists[0].listName}`));

    await waitFor(() => {
      expect(mockEditTodoList).toHaveBeenCalledWith(mockLists[0]._id, {
        isViewing: !mockLists[0].isViewing,
      });
    });
  });

  describe("when handling dragging and dropping events", () => {
    let mockEditTask;
    let mockEditSubtask;

    beforeEach(() => {
      mockEditTask = jest.fn().mockResolvedValue({});
      mockEditSubtask = jest.fn().mockResolvedValue({});
      useTodoListsContext.mockReturnValue(
        getMockContextValue({
          todoLists: [mockList1, mockList2, mockList3, mockList4],
          editTask: mockEditTask,
          editSubtask: mockEditSubtask,
        })
      );
      render(<CalendarPage />);
    });

    const getEventDropFn = () => {
      const fcProps = mockFullCalendarProps.mock.calls[0][0];
      return fcProps.eventDrop;
    };

    test("warns and reverts for Canvas task", async () => {
      const handleEventDrop = getEventDropFn();
      const mockRevert = jest.fn();
      const eventInfo = {
        event: {
          start: new Date("2025-05-20T10:00:00.000Z"),
          extendedProps: { isCanvasTask: true },
        },
        revert: mockRevert,
      };

      await act(async () => {
        handleEventDrop(eventInfo);
      });

      await waitFor(() => {
        expect(toast.warning).toHaveBeenCalledWith(
          "This is a Canvas task. The due time cannot be changed unless it is updated on Canvas.",
          expect.any(Object)
        );
      });

      expect(mockRevert).toHaveBeenCalled();
      expect(mockEditTask).not.toHaveBeenCalled();
      expect(mockEditSubtask).not.toHaveBeenCalled();
    });

    test("updates task due date (not scheduled)", async () => {
      const handleEventDrop = getEventDropFn();
      const newDate = new Date("2025-05-21T12:00:00.000Z");
      const eventInfo = {
        event: {
          start: newDate,
          extendedProps: {
            isSubtask: false,
            isScheduledTime: false,
            listId: "list10",
            taskId: "task10",
          },
        },
        revert: jest.fn(),
      };
      await act(async () => {
        handleEventDrop(eventInfo);
      });
      expect(mockEditTask).toHaveBeenCalledWith("list10", "task10", {
        dueDate: newDate,
      });
    });

    test("updates task scheduled time", async () => {
      const handleEventDrop = getEventDropFn();
      const newStartTime = new Date("2025-05-22T14:00:00.000Z");
      const newEndTime = new Date("2025-05-22T16:00:00.000Z");
      const eventInfo = {
        event: {
          start: newStartTime,
          end: newEndTime,
          extendedProps: {
            isSubtask: false,
            isScheduledTime: true,
            listId: "list11",
            taskId: "task21",
          },
        },
        revert: jest.fn(),
      };
      await act(async () => {
        handleEventDrop(eventInfo);
      });
      expect(mockEditTask).toHaveBeenCalledWith("list11", "task21", {
        startTime: newStartTime,
        endTime: newEndTime,
      });
    });
  });

  describe("when resizing events", () => {
    let mockEditTask;
    let mockEditSubtask;

    beforeEach(() => {
      mockEditTask = jest.fn().mockResolvedValue({});
      mockEditSubtask = jest.fn().mockResolvedValue({});
      useTodoListsContext.mockReturnValue(
        getMockContextValue({
          todoLists: [mockList1, mockList2, mockList3, mockList4],
          editTask: mockEditTask,
          editSubtask: mockEditSubtask,
        })
      );
      render(<CalendarPage />);
    });

    const getEventResizeFn = () => {
      const fcProps = mockFullCalendarProps.mock.calls[0][0];
      return fcProps.eventResize;
    };

    test("warns and reverts if not a scheduled time event", async () => {
      const handleEventResize = getEventResizeFn();
      const mockRevert = jest.fn();
      const eventInfo = {
        event: {
          start: new Date(),
          end: new Date(),
          extendedProps: { isScheduledTime: false },
        },
        revert: mockRevert,
      };
      await act(async () => {
        handleEventResize(eventInfo);
      });

      await waitFor(() => {
        expect(toast.warning).toHaveBeenCalledWith(
          "Due date timeslots for tasks are fixed and cannot be changed.",
          expect.any(Object)
        );
      });

      expect(mockRevert).toHaveBeenCalled();
    });

    test("updates task scheduled time on resize", async () => {
      const handleEventResize = getEventResizeFn();
      const newStartTime = new Date("2025-05-16T13:00:00.000Z");
      const newEndTime = new Date("2025-05-16T17:00:00.000Z");
      const eventInfo = {
        event: {
          start: newStartTime,
          end: newEndTime,
          extendedProps: {
            isSubtask: false,
            isScheduledTime: true,
            listId: "list1",
            taskId: "task2",
          },
        },
        revert: jest.fn(),
      };
      await act(async () => {
        handleEventResize(eventInfo);
      });
      expect(mockEditTask).toHaveBeenCalledWith("list1", "task2", {
        startTime: newStartTime,
        endTime: newEndTime,
      });
    });

    test("updates subtask scheduled time on resize", async () => {
      const handleEventResize = getEventResizeFn();
      const newStartTime = new Date("2025-05-16T17:30:00.000Z");
      const newEndTime = new Date("2025-05-16T18:30:00.000Z");
      const eventInfo = {
        event: {
          start: newStartTime,
          end: newEndTime,
          extendedProps: {
            isSubtask: true,
            isScheduledTime: true,
            listId: "list1",
            taskId: "task2",
            subtaskId: "sub2",
          },
        },
        revert: jest.fn(),
      };
      await act(async () => {
        handleEventResize(eventInfo);
      });
      expect(mockEditSubtask).toHaveBeenCalledWith("list1", "task2", "sub2", {
        startTime: newStartTime,
        endTime: newEndTime,
      });
    });
  });

  describe("eventWithPopover and popoverContent", () => {
    beforeEach(() => {
      useTodoListsContext.mockReturnValue(
        getMockContextValue({
          todoLists: [],
        })
      );
      render(<CalendarPage />);
    });

    const getEventContentFn = () => {
      const fcProps = mockFullCalendarProps.mock.calls[0][0];
      return fcProps.eventContent; // This is our eventWithPopover function
    };

    test("eventWithPopover renders correctly for non-scheduled event", () => {
      const eventContentFn = getEventContentFn();
      const mockEvent = {
        title: "Test Event",
        start: new Date("2025-05-20T22:30:00.000Z"),
        extendedProps: {
          isScheduledTime: false,
          isCanvasTask: false,
          listName: "My List",
          priority: "High",
          description: "Event description here",
        },
        backgroundColor: "blue",
      };

      // Render the content of a single event
      const { getByText, getByTestId } = render(
        <div>{eventContentFn({ event: mockEvent })}</div>
      );

      // Check event title in the main display (includes time)
      expect(
        getByText((content) => content.startsWith("10:30 Test Event"))
      ).toBeInTheDocument();

      // Check Popover title and content (simplified due to mock)
      const popover = getByTestId("mock-popover");
      expect(popover).toBeInTheDocument();

      expect(getByTestId("mock-popover-content").textContent).toContain(
        "21 Wed, 10:30"
      );
    });

    test("eventWithPopover renders correctly for scheduled event", () => {
      const eventContentFn = getEventContentFn();
      const mockEvent = {
        title: "Scheduled Meeting",
        start: new Date("2025-05-20T04:00:00.000Z"),
        end: new Date("2025-05-20T08:30:00.000Z"),
        extendedProps: {
          isScheduledTime: true,
          isCanvasTask: false,
          listName: "Work Meetings",
          priority: "Medium",
          description: "Meeting about Q3 roadmap.",
        },
        backgroundColor: "green",
      };

      const { getByText, getByTestId } = render(
        <div>{eventContentFn({ event: mockEvent })}</div>
      );

      // Check event title in the main display (includes time range)
      expect(
        getByText((content) =>
          content.startsWith("16:00 - 20:30 Scheduled Meeting")
        )
      ).toBeInTheDocument();

      expect(getByTestId("mock-popover-content").textContent).toContain(
        "20 Tue, 16:00 - 20:30"
      );
    });

    test("popoverContent renders correctly for multi-day scheduled event", () => {
      const eventContentFn = getEventContentFn();
      const mockEvent = {
        title: "Multi-day Conference",
        start: new Date("2025-05-20T09:00:00.000Z"),
        end: new Date("2025-05-22T17:00:00.000Z"),
        extendedProps: {
          isScheduledTime: true,
          listName: "Events",
          priority: "Low",
          description: "Annual tech conference.",
        },
      };

      const { getByTestId } = render(
        <div>{eventContentFn({ event: mockEvent })}</div>
      );
      expect(getByTestId("mock-popover-content").textContent).toContain(
        "20 Tue 21:00 - 23 Fri 05:00"
      );
    });
  });
});

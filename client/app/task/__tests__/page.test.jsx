import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TasksPage from "../page";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useDragContext } from "@/contexts/DragContext";
import { toast } from "react-toastify";

// Mock dependencies
jest.mock("@/contexts/TodoListContext");
jest.mock("@/contexts/DragContext");
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock external components
jest.mock("react-spinners", () => ({
  ClipLoader: () => <div data-testid="clip-loader">Loading...</div>,
}));

jest.mock("@/components/ui/ProtectedUserRoute", () => ({
  __esModule: true,
  default: ({ children }) => (
    <div data-testid="protected-route">{children}</div>
  ),
}));

jest.mock("@/components/ui/list/TaskList", () => {
  return jest.fn(({ list, tasks, isAggregated }) => (
    <div data-testid={`task-list-${list._id}`} className="task-list-component">
      <h2>{list.listName}</h2>
      <div>Tasks count: {tasks ? tasks.length : 0}</div>
      {isAggregated && <div data-testid="aggregated-view">Aggregated View</div>}
    </div>
  ));
});

jest.mock("@/components/ui/sidebar/Sidebar", () => {
  return jest.fn((props) => (
    <div data-testid="sidebar">
      <button
        data-testid="add-list-btn"
        onClick={() => props.handleAddTodoList("New Todo List")}
      >
        Add List
      </button>
      <button
        data-testid="toggle-view-btn"
        onClick={() =>
          props.handleToggleViewing({ _id: "list1", isViewing: true })
        }
      >
        Toggle List
      </button>
      <div data-testid="view-mode">{props.viewMode}</div>
      <button
        data-testid="set-daily-view"
        onClick={() => props.setViewMode("daily")}
      >
        Daily View
      </button>
      <button
        data-testid="set-weekly-view"
        onClick={() => props.setViewMode("weekly")}
      >
        Weekly View
      </button>
      <button
        data-testid="set-all-view"
        onClick={() => props.setViewMode("all")}
      >
        All View
      </button>
      <button
        data-testid="toggle-aggregated"
        onClick={() => props.setIsAggregated(!props.isAggregated)}
      >
        {props.isAggregated ? "Disable Aggregated" : "Enable Aggregated"}
      </button>
    </div>
  ));
});

// Mock DND Kit
jest.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }) => <div data-testid="dnd-context">{children}</div>,
  closestCenter: jest.fn(),
  KeyboardSensor: jest.fn(),
  PointerSensor: jest.fn(),
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
}));

jest.mock("@dnd-kit/sortable", () => ({
  arrayMove: jest.fn((items, oldIndex, newIndex) => {
    const result = [...items];
    const [removed] = result.splice(oldIndex, 1);
    result.splice(newIndex, 0, removed);
    return result;
  }),
  SortableContext: ({ children }) => (
    <div data-testid="sortable-context">{children}</div>
  ),
  sortableKeyboardCoordinates: jest.fn(),
  horizontalListSortingStrategy: jest.fn(),
  useSortable: jest.fn(() => ({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    transition: null,
  })),
}));

jest.mock("@dnd-kit/utilities", () => ({
  CSS: {
    Transform: {
      toString: jest.fn(() => ""),
    },
  },
}));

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

describe("TasksPage", () => {
  // Setup default mocks before each test
  beforeEach(() => {
    // Mock the drag context
    useDragContext.mockReturnValue({
      isDragging: { current: false },
    });

    // Clear all mocks between tests
    jest.clearAllMocks();
  });

  test("renders loading state when todoLists are loading", () => {
    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: true,
      error: null,
      addTodoList: jest.fn(),
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);
    expect(screen.getByTestId("clip-loader")).not.toBeNull();
  });

  test("renders error state when there's an error", () => {
    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: { message: "Failed to fetch todo lists" },
      addTodoList: jest.fn(),
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);
    expect(
      screen.getByText("Error: Failed to fetch todo lists")
    ).not.toBeNull();
  });

  test("renders todo lists correctly", () => {
    const mockLists = [
      {
        _id: "list1",
        listName: "Important Tasks",
        tasks: [{ _id: "task1", name: "Task 1", dueDate: new Date() }],
        isViewing: true,
        position: 0,
      },
      {
        _id: "list2",
        listName: "Work Tasks",
        tasks: [{ _id: "task2", name: "Task 2" }],
        isViewing: true,
        position: 1,
      },
      {
        _id: "list3",
        listName: "Hidden List",
        tasks: [],
        isViewing: false,
        position: 2,
      },
    ];

    useTodoListsContext.mockReturnValue({
      todoLists: mockLists,
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);

    // Should display visible lists
    expect(screen.getByText("Important Tasks")).not.toBeNull();
    expect(screen.getByText("Work Tasks")).not.toBeNull();

    // Hidden list should not be rendered
    expect(screen.queryByText("Hidden List")).toBeNull();
  });

  test("adds a new todo list", async () => {
    const mockAddTodoList = jest.fn().mockResolvedValue({});

    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: null,
      addTodoList: mockAddTodoList,
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);

    // Click the add list button in the sidebar
    const addButton = screen.getByTestId("add-list-btn");
    await userEvent.click(addButton);

    // Verify the addTodoList function was called with correct params
    expect(mockAddTodoList).toHaveBeenCalledWith("New Todo List", 0);

    // Check if success toast was shown
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "List added successfully! You can start adding tasks.",
        expect.any(Object)
      );
    });
  });

  test("toggles list visibility", async () => {
    const mockEditTodoList = jest.fn().mockResolvedValue({});

    useTodoListsContext.mockReturnValue({
      todoLists: [
        {
          _id: "list1",
          listName: "Test List",
          tasks: [],
          isViewing: true,
          position: 0,
        },
      ],
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
      editTodoList: mockEditTodoList,
    });

    render(<TasksPage />);

    // Click the toggle view button
    const toggleButton = screen.getByTestId("toggle-view-btn");
    await userEvent.click(toggleButton);

    // Verify editTodoList was called to toggle visibility
    expect(mockEditTodoList).toHaveBeenCalledWith("list1", {
      isViewing: false,
    });
  });

  test("switches view modes", async () => {
    // Create a task for today and one for next week
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const mockLists = [
      {
        _id: "list1",
        listName: "Mixed Tasks",
        tasks: [
          { _id: "task1", name: "Today's Task", dueDate: today.toISOString() },
          {
            _id: "task2",
            name: "Next Week's Task",
            dueDate: nextWeek.toISOString(),
          },
          { _id: "task3", name: "No Due Date", dueDate: null },
        ],
        isViewing: true,
        position: 0,
      },
    ];

    useTodoListsContext.mockReturnValue({
      todoLists: mockLists,
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);

    // First check default view mode (all)
    expect(screen.getByTestId("view-mode").textContent).toBe("all");

    // Switch to daily view
    const dailyButton = screen.getByTestId("set-daily-view");
    await userEvent.click(dailyButton);

    // Verify view mode changed
    expect(screen.getByTestId("view-mode").textContent).toBe("daily");

    // Switch to weekly view
    const weeklyButton = screen.getByTestId("set-weekly-view");
    await userEvent.click(weeklyButton);

    // Verify view mode changed
    expect(screen.getByTestId("view-mode").textContent).toBe("weekly");
  });

  test("toggles aggregated view", async () => {
    const mockLists = [
      {
        _id: "list1",
        listName: "List 1",
        tasks: [{ _id: "task1", name: "Task 1" }],
        isViewing: true,
        position: 0,
      },
      {
        _id: "list2",
        listName: "List 2",
        tasks: [{ _id: "task2", name: "Task 2" }],
        isViewing: true,
        position: 1,
      },
    ];

    useTodoListsContext.mockReturnValue({
      todoLists: mockLists,
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
      editTodoList: jest.fn(),
    });

    render(<TasksPage />);

    // Verify no aggregated view initially
    expect(screen.queryByTestId("aggregated-view")).toBeNull();

    // Toggle aggregated view
    const toggleButton = screen.getByTestId("toggle-aggregated");
    await userEvent.click(toggleButton);

    // Check that aggregated view is now displayed
    expect(screen.getByTestId("aggregated-view")).not.toBeNull();
    expect(screen.getByText("All Tasks")).not.toBeNull();
  });
});

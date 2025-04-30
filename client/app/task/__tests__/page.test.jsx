import { render, screen } from "@testing-library/react";
import TasksPage from "../page";
import useCourses from "@/hooks/useCourses";
import useAssignments from "@/hooks/useAssignments";
import { getByText } from "@testing-library/jest-dom";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { AuthContextProvider } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation"; 

jest.mock("@/hooks/useCourses");
jest.mock("@/hooks/useAssignments");
jest.mock("react-spinners", () => ({
  ClipLoader: () => <div data-testid="clip-loader" role="status" />,
}));

jest.mock("@/contexts/TodoListContext", () => {
  return {
    useTodoListsContext: jest.fn(),
    TodoListsProvider: ({ children }) => <>{children}</>, 
  };
});

jest.mock("next/navigation", () => ({
  useRouter: jest.fn().mockReturnValue({
    push: jest.fn(), 
  }),
}));

beforeEach(() => {
  localStorage.setItem("user", JSON.stringify({ token: "test-token" }));
});

afterEach(() => {
  localStorage.clear();
});

describe("TasksPage", () => {
  it("renders loading state when courses and assignments are loading", () => {
    useCourses.mockReturnValue({
      courses: [],
      isLoading: true,
      error: null,
    });
    useAssignments.mockReturnValue({
      assignmentsByCourse: {},
      isLoading: true,
      error: null,
      fetchAssignments: jest.fn(),
    });

    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
    });

  
    render(
      <AuthContextProvider>
        <TasksPage />
      </AuthContextProvider>
    );

    expect(screen.getByTestId("clip-loader")).toBeInTheDocument();
  });

  it("renders error state when there is an error", () => {
    useCourses.mockReturnValue({
      courses: [],
      isLoading: false,
      error: { message: "Courses error" },
    });
    useAssignments.mockReturnValue({
      assignmentsByCourse: {},
      isLoading: false,
      error: null,
      fetchAssignments: jest.fn(),
    });

    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
    });

  
    render(
      <AuthContextProvider>
        <TasksPage />
      </AuthContextProvider>
    );

    expect(screen.getByText("Error: Courses error")).toBeInTheDocument();
  });

  it("renders TaskList components for each course", () => {
    useCourses.mockReturnValue({
      courses: [
        { id: 1, course_code: "COURSE101" },
        { id: 2, course_code: "COURSE102" },
      ],
      isLoading: false,
      error: null,
    });
    useAssignments.mockReturnValue({
      assignmentsByCourse: {
        1: [
          {
            id: 1,
            name: "Task 1",
            has_submitted_submissions: true,
            due_at: "2023-10-10T12:00:00Z",
            points_possible: 10,
          },
        ],
        2: [
          {
            id: 2,
            name: "Task 2",
            has_submitted_submissions: false,
            due_at: "2023-10-11T12:00:00Z",
            points_possible: 20,
          },
        ],
      },
      isLoading: false,
      error: null,
      fetchAssignments: jest.fn(),
    });

      useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
    });

    render(
      <AuthContextProvider>
        <TasksPage />
      </AuthContextProvider>
    );

    expect(screen.getByRole("heading", { name: "COURSE101" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "COURSE102" })).toBeInTheDocument();
  });
});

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
  it("renders loading state when todoLists are loading", () => {
    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: true,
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
    useTodoListsContext.mockReturnValue({
      todoLists: [],
      isLoading: false,
      error: { message: "Courses error" },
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

    useTodoListsContext.mockReturnValue({
      todoLists: [
        { _id: 1, listName: "COURSE101", tasks: [] },
        { _id: 2, listName: "COURSE102", tasks: [] },
      ],
      isLoading: false,
      error: null,
      addTodoList: jest.fn(),
    });

    render(
      <AuthContextProvider>
        <TasksPage />
      </AuthContextProvider>
    );

    expect(
      screen.getByRole("heading", { name: "COURSE101" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "COURSE102" })
    ).toBeInTheDocument();
  });
});

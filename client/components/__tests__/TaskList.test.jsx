import { render, screen, fireEvent } from "@testing-library/react";
import TaskList from "../ui/TaskList";
import TaskModal from "../ui/TaskModal";
import { ClipLoader } from "react-spinners";
import { AuthContext } from "@/contexts/AuthContext";
import { getByText, getByTestId } from "@testing-library/jest-dom";

jest.mock("react-spinners", () => ({
  ClipLoader: jest.fn(() => <div data-testid="clip-loader" />),
}));

jest.mock("../ui/TaskModal", () =>
  jest.fn(() => <div data-testid="task-modal" />)
);

describe("TaskList Component", () => {
  const mockFetchCourses = jest.fn();
  jest.mock("@/hooks/useCourses.js", () => ({
    fetchCourses: mockFetchCourses,
  }));

  const tasks = [
    {
      id: 1,
      name: "Task 1",
      has_submitted_submissions: true,
      due_at: "2023-10-10T12:00:00Z",
      points_possible: 10,
    },
    {
      id: 2,
      name: "Task 2",
      has_submitted_submissions: false,
      due_at: "2023-10-11T12:00:00Z",
      points_possible: 20,
    },
  ];

  const mockAuthContextValue = {
    user: { id: 1, name: "Test User" },
    dispatch: jest.fn(),
    loading: false,
  };

  const renderWithAuthContext = (ui) => {
    return render(
      <AuthContext.Provider value={mockAuthContextValue}>
        {ui}
      </AuthContext.Provider>
    );
  };

  it("renders the component with tasks", () => {
    renderWithAuthContext(
      <TaskList name="Test Task List" tasks={tasks} isLoadingTasks={false} />
    );

    expect(screen.getByText("Test Task List")).toBeInTheDocument();
    expect(screen.getByText("Task 1")).toBeInTheDocument();
    expect(screen.getByText("Task 2")).toBeInTheDocument();
  });

  it("renders a loading spinner when tasks are loading", () => {
    renderWithAuthContext(
      <TaskList name="Test Task List" tasks={[]} isLoadingTasks={true} />
    );

    expect(screen.getByTestId("clip-loader")).toBeInTheDocument();
  });

  it("renders a message when there are no tasks", () => {
    renderWithAuthContext(
      <TaskList name="Test Task List" tasks={[]} isLoadingTasks={false} />
    );

    expect(screen.getByText("No tasks!")).toBeInTheDocument();
  });

  it("opens the TaskModal when the add button is clicked", () => {
    renderWithAuthContext(
      <TaskList name="Test Task List" tasks={tasks} isLoadingTasks={false} />
    );

    const addButton = screen.getByRole("button");
    fireEvent.click(addButton);

    expect(screen.getByTestId("task-modal")).toBeInTheDocument();
  });

  it("renders correctly when the user is authenticated", () => {
    renderWithAuthContext(
      <TaskList
        name="Authenticated Task List"
        tasks={tasks}
        isLoadingTasks={false}
      />
    );

    expect(screen.getByText("Authenticated Task List")).toBeInTheDocument();
    expect(screen.getByText("Task 1")).toBeInTheDocument();
    expect(screen.getByText("Task 2")).toBeInTheDocument();
  });

  it("does not render tasks when loading is true in TaskList", () => {
    renderWithAuthContext(
      <TaskList name="Loading Task List" tasks={tasks} isLoadingTasks={true} />
    );

    expect(screen.queryByText("Task 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Task 2")).not.toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import CompleteTaskSection from "../CompleteTaskSection";

jest.mock("../../task/CanvasTask", () =>
  jest.fn(() => <div data-testid="canvas-task">Canvas Task</div>)
);
jest.mock("../../task/UserTask", () =>
  jest.fn(() => <div data-testid="user-task">User Task</div>)
);

describe("CompleteTaskSection", () => {
  it("renders 'No completed tasks' when tasks are empty", () => {
    render(<CompleteTaskSection tasks={[]} onToggle={jest.fn()} list={{}} />);

    expect(screen.getByText("No completed tasks")).toBeInTheDocument();
  });

  it("renders CanvasTask components for canvas tasks", () => {
    const mockTasks = [
      { _id: "1", type: "canvas", name: "Canvas Task 1" },
      { _id: "2", type: "canvas", name: "Canvas Task 2" },
    ];

    render(
      <CompleteTaskSection tasks={mockTasks} onToggle={jest.fn()} list={{}} />
    );

    const canvasTasks = screen.getAllByTestId("canvas-task");
    expect(canvasTasks).toHaveLength(2);
  });

  it("renders UserTask components for user tasks", () => {
    const mockTasks = [
      { _id: "1", type: "user", name: "User Task 1" },
      { _id: "2", type: "user", name: "User Task 2" },
    ];

    render(
      <CompleteTaskSection tasks={mockTasks} onToggle={jest.fn()} list={{}} />
    );

    const userTasks = screen.getAllByTestId("user-task");
    expect(userTasks).toHaveLength(2);
  });

  it("renders both CanvasTask and UserTask components for mixed tasks", () => {
    const mockTasks = [
      { _id: "1", type: "canvas", name: "Canvas Task 1" },
      { _id: "2", type: "user", name: "User Task 1" },
    ];

    render(
      <CompleteTaskSection tasks={mockTasks} onToggle={jest.fn()} list={{}} />
    );

    expect(screen.getByTestId("canvas-task")).toBeInTheDocument();
    expect(screen.getByTestId("user-task")).toBeInTheDocument();
  });
});

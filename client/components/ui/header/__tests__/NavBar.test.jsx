import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NavBar from "../NavBar";
import "@testing-library/jest-dom";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useLogout } from "@/hooks/useLogout";

// Mock dependencies
jest.mock("@/hooks/useAuthContext");
jest.mock("@/hooks/useLogout");
jest.mock("@/components/ui/header/ActiveLink", () => ({ children, href }) => (
  <a href={href}>{children}</a>
));
jest.mock("@/components/ui/header/Avatar", () => ({ username }) => (
  <div data-testid="avatar">{username}</div>
));
jest.mock("@/components/ui/header/ThemeToggle", () => () => (
  <div data-testid="theme-toggle" />
));
// Mock `usePathname` from Next.js
jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

describe("NavBar", () => {
  const mockLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useLogout.mockReturnValue({ logout: mockLogout });
  });

  it("renders the brand title", () => {
    useAuthContext.mockReturnValue({
      user: { username: "John" },
      dispatch: jest.fn(),
    });
    render(<NavBar />);
    expect(screen.getByText("CanvasMate")).toBeInTheDocument();
  });

  it("displays the correct navigation links", () => {
    useAuthContext.mockReturnValue({
      user: { username: "John" },
      dispatch: jest.fn(),
    });
    render(<NavBar />);
    expect(screen.getByText("Calendar")).toBeInTheDocument();
    expect(screen.getByText("Tasks")).toBeInTheDocument();
  });

  it("shows the theme toggle", () => {
    useAuthContext.mockReturnValue({
      user: { username: "John" },
      dispatch: jest.fn(),
    });
    render(<NavBar />);
    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("renders the user's avatar and username", async () => {
    useAuthContext.mockReturnValue({
      user: { username: "John" },
      dispatch: jest.fn(),
    });
    render(<NavBar />);

    const trigger = screen.getByTestId("avatar-dropdown-trigger");
    await userEvent.click(trigger);

    expect(screen.getByText("Hi, John!")).toBeInTheDocument();
  });

  it("calls logout and redirects on logout click", async () => {
    const originalLocation = window.location;
    delete window.location;
    window.location = { href: "" };

    const dispatchMock = jest.fn();
    useAuthContext.mockReturnValue({
      user: { username: "John" },
      dispatch: dispatchMock,
    });
    render(<NavBar />);

    const trigger = screen.getByTestId("avatar-dropdown-trigger");
    await userEvent.click(trigger);

    fireEvent.click(screen.getByText("Log out"));

    expect(mockLogout).toHaveBeenCalledWith(dispatchMock);
    expect(window.location.href).toBe("/auth/login");

    window.location = originalLocation; // Restore
  });

  it("displays fallback avatar when user is missing", () => {
    useAuthContext.mockReturnValue({ user: null, dispatch: jest.fn() });
    render(<NavBar />);
    expect(screen.getByTestId("avatar")).toHaveTextContent("default");
  });

  it("would navigate to Tasks page when Tasks button is clicked", async () => {
    const mockPathname = jest.fn();
    mockPathname.mockReturnValue("/");

    render(<NavBar />);

    const tasksButton = screen.getByRole("link", { name: /tasks/i });
    expect(tasksButton).toBeInTheDocument();
    expect(tasksButton).toHaveAttribute("href", "/task");
  });

  it("would navigate to Calendar page when Calendar button is clicked", async () => {
    const mockPathname = jest.fn();
    mockPathname.mockReturnValue("/");

    render(<NavBar />);

    const calendarButton = screen.getByRole("link", { name: /calendar/i });
    expect(calendarButton).toBeInTheDocument();
    expect(calendarButton).toHaveAttribute("href", "/calendar");
  });

  it("does not show the greeting when the user is undefined", () => {
    useAuthContext.mockReturnValue({ user: undefined, dispatch: jest.fn() });

    render(<NavBar />);

    expect(screen.queryByText(/Hi,/i)).not.toBeInTheDocument();
  });
});

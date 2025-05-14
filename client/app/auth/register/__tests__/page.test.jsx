import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RegisterPage from "../page";
import { useRegister } from "@/hooks/useRegister";

// Mock the `useRegister` hook
jest.mock("@/hooks/useRegister", () => ({
  useRegister: jest.fn(),
}));

describe("RegisterPage", () => {
  const mockRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useRegister.mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: null,
    });
  });

  it("renders the registration form", () => {
    render(<RegisterPage />);

    // Check if all form elements are rendered
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /register/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/already have an account\?/i)).toBeInTheDocument();
  });

  it("calls register function with correct inputs on form submission", async () => {
    render(<RegisterPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /register/i });

    // Simulate user input
    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    // Mock successful registration
    mockRegister.mockResolvedValueOnce(true);

    // Mock window.location.href
    delete window.location;
    window.location = { href: "" };

    // Submit the form
    fireEvent.click(submitButton);

    // Wait for async actions
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith("testuser", "password123");
    });

    // Verify redirection
    expect(window.location.href).toBe("/auth/login");
  });

  it("displays an error message if registration fails", async () => {
    useRegister.mockReturnValueOnce({
      register: mockRegister,
      isLoading: false,
      error: "Registration failed",
    });

    render(<RegisterPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /register/i });

    // Simulate user input
    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    // Mock registration failure
    mockRegister.mockResolvedValueOnce(false);

    // Submit the form
    fireEvent.click(submitButton);

    // Wait for async actions
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith("testuser", "password123");
    });

    // Verify error message
    expect(screen.getByText(/registration failed/i)).toBeInTheDocument();
  });

  it("disables the submit button when loading", () => {
    useRegister.mockReturnValueOnce({
      register: mockRegister,
      isLoading: true,
      error: null,
    });

    render(<RegisterPage />);

    const submitButton = screen.getByRole("button", { name: /register/i });

    // Verify that the button is disabled
    expect(submitButton).toBeDisabled();
  });
});

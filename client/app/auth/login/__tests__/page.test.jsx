import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SignInPage from "../page";
import { useLogin } from "@/hooks/useLogin";
import { useAuthContext } from "@/hooks/useAuthContext";

// Mock hooks
jest.mock("@/hooks/useLogin", () => ({
    useLogin: jest.fn(),
}));

jest.mock("@/hooks/useAuthContext", () => ({
    useAuthContext: jest.fn(),
}));

describe("SignInPage", () => {
    const mockLogin = jest.fn();
    const mockDispatch = jest.fn();
    const mockSetIsLoading = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        useLogin.mockReturnValue({
            login: mockLogin,
            isLoading: false,
            setIsLoading: mockSetIsLoading,
            error: null,
        });
        useAuthContext.mockReturnValue({
            dispatch: mockDispatch,
        });
    });

    it("renders the sign-in form", () => {
        render(<SignInPage />);

        expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/canvas access token/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
        expect(
            screen.getByText(/don't have an account\?/i)
        ).toBeInTheDocument();
    });

    it("displays an error message if login fails", async () => {
        useLogin.mockReturnValueOnce({
            login: mockLogin,
            isLoading: false,
            setIsLoading: jest.fn(),
            error: "Invalid credentials",
        });

        render(<SignInPage />);

        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const canvasTokenInput = screen.getByLabelText(/canvas access token/i);
        const submitButton = screen.getByRole("button", { name: /sign in/i });

        // Simulate user input
        fireEvent.change(usernameInput, { target: { value: "testuser" } });
        fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
        fireEvent.change(canvasTokenInput, { target: { value: "canvas-token" } });

        // Mock login failure
        mockLogin.mockResolvedValueOnce(false);

        // Submit the form
        fireEvent.click(submitButton);

        // Wait for async actions
        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith(
                "testuser",
                "wrongpassword",
                "canvas-token",
                mockDispatch
            );
        });

        // Verify error message
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    it("redirects to /calendar and stops loading on successful login", async () => {
        render(<SignInPage />);

        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const canvasTokenInput = screen.getByLabelText(/canvas access token/i);
        const submitButton = screen.getByRole("button", { name: /sign in/i });

        // Simulate user input
        fireEvent.change(usernameInput, { target: { value: "testuser" } });
        fireEvent.change(passwordInput, { target: { value: "password123" } });
        fireEvent.change(canvasTokenInput, { target: { value: "canvas-token" } });

        // Mock login success
        mockLogin.mockResolvedValueOnce(true);

        // Mock window.location.href
        delete window.location;
        window.location = { href: "" };

        // Submit the form
        fireEvent.click(submitButton);
        // Wait for async actions
        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith(
                "testuser",
                "password123",
                "canvas-token",
                mockDispatch
            );
        });

        // Verify setIsLoading is called with false
        expect(mockSetIsLoading).toHaveBeenCalledWith(false);

        // Verify redirection to /calendar
        expect(window.location.href).toBe("/calendar");
    });

    it("displays a loading spinner when isLoading is true", () => {
        // Mock isLoading as true
        useLogin.mockReturnValue({
            login: jest.fn(),
            isLoading: true,
            setIsLoading: mockSetIsLoading,
            error: null,
        });

        render(<SignInPage />);

        // Verify that the button displays the loading spinner
        expect(screen.getByRole("button")).toBeDisabled();
        expect(screen.getByRole("button")).toContainElement(
            screen.getByTestId("clip-loader")
        );
    });

    it("displays 'Sign In' text when isLoading is false", () => {
        // Mock isLoading as false
        useLogin.mockReturnValue({
            login: jest.fn(),
            isLoading: false,
            setIsLoading: mockSetIsLoading,
            error: null,
        });

        render(<SignInPage />);

        // Verify that the button displays the text "Sign In"
        expect(screen.getByRole("button")).toBeEnabled();
        expect(screen.getByRole("button")).toHaveTextContent("Sign In");
    });
});

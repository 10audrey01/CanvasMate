import React from "react";
import { render, screen } from "@testing-library/react";
import ProtectedRoute from "../ProtectedUserRoute";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/hooks/useAuthContext";
import '@testing-library/jest-dom';

// Mocks
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/hooks/useAuthContext", () => ({
  useAuthContext: jest.fn(),
}));

describe("ProtectedRoute", () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    useRouter.mockReturnValue({ push: mockPush });
    mockPush.mockReset();
  });

  it("should return null when loading is true", () => {
    // ARRANGE
    useAuthContext.mockReturnValue({ user: null, loading: true });

    // ACT
    const { container } = render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    // ASSERT
    expect(container.firstChild).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("should redirect to /auth/login when user is null and not loading", () => {
    // ARRANGE
    useAuthContext.mockReturnValue({ user: null, loading: false });

    // ACT
    const { container } = render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    // ASSERT
    expect(mockPush).toHaveBeenCalledWith("/auth/login");
    expect(container.firstChild).toBeNull();
  });

  it("should render children when user is authenticated", () => {
    // ARRANGE
    useAuthContext.mockReturnValue({ user: { name: "Test User" }, loading: false });

    // ACT
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    // ASSERT
    expect(screen.getByText("Protected Content")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
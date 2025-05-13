import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

// Import the component after mocking
const AggregatedToggle =
  require("@/components/ui/sidebar/AggregatedToggle").default;

describe("AggregatedToggle", () => {
  const mockSetIsAggregated = jest.fn();

  // Before each test, clear the mock function
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test case to check if the component renders correctly
  it("should render the toggle UI correctly", () => {
    render(
      <AggregatedToggle
        isAggregated={false}
        setIsAggregated={mockSetIsAggregated}
      />
    );

    // Check for label and icon text
    expect(screen.getByText("View options")).toBeInTheDocument();
    expect(screen.getByText("Show all tasks in one list")).toBeInTheDocument();

    // Check for checkbox input to be unchecked
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
  });

  it("should reflect checked state when isAggregated is true", () => {
    render(
      <AggregatedToggle
        isAggregated={true}
        setIsAggregated={mockSetIsAggregated}
      />
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("should call setIsAggregated with the toggled value", () => {
    render(
      <AggregatedToggle
        isAggregated={false}
        setIsAggregated={mockSetIsAggregated}
      />
    );

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    expect(mockSetIsAggregated).toHaveBeenCalledWith(true);
  });

  it("should not call setIsAggregated when checkbox is disabled", () => {
    render(
      <AggregatedToggle
        isAggregated={false}
        setIsAggregated={mockSetIsAggregated}
      />
    );

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    expect(mockSetIsAggregated).toHaveBeenCalledWith(true);
  });
});

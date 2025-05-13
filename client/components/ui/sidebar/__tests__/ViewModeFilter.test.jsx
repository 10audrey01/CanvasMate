// Import necessary testing utilities and the component to be tested
import { render, screen, fireEvent } from "@testing-library/react";
import ViewModeFilter from "../ViewModeFilter";
import "@testing-library/jest-dom";

describe("ViewModeFilter", () => {
  // Test to verify that the component renders all filter options properly
  it("renders the filter options correctly", () => {
    const mockSetViewMode = jest.fn(); // Mock function for setViewMode prop
    render(<ViewModeFilter viewMode="all" setViewMode={mockSetViewMode} />); // Render component with "all" as the current view mode

    // Assert that all filter options and the label are present in the DOM
    expect(screen.getByText("Filter by date")).toBeInTheDocument();
    expect(screen.getByLabelText("All tasks")).toBeInTheDocument();
    expect(screen.getByLabelText("Due today")).toBeInTheDocument();
    expect(screen.getByLabelText("Due this week")).toBeInTheDocument();
  });

  // Test to ensure clicking an option triggers the setViewMode callback with the correct value
  it("calls setViewMode when a filter option is selected", () => {
    const mockSetViewMode = jest.fn();

    // Render component with "all" as the default mode
    render(<ViewModeFilter viewMode="all" setViewMode={mockSetViewMode} />);

    // Locate the "Due today" radio button and simulate a click event on it
    const dailyOption = screen.getByLabelText("Due today");
    fireEvent.click(dailyOption);

    // Check that the mock function was called with the expected value
    expect(mockSetViewMode).toHaveBeenCalledWith("daily");
  });

  // Test to verify the correct radio button is pre-selected based on the viewMode prop
  it("checks the correct radio button based on viewMode prop", () => {
    const mockSetViewMode = jest.fn();
    render(<ViewModeFilter viewMode="weekly" setViewMode={mockSetViewMode} />);

    // Assert that the "Due this week" radio button is checked when viewMode is "weekly"
    const weeklyOption = screen.getByLabelText("Due this week");
    expect(weeklyOption).toBeChecked();
  });
});

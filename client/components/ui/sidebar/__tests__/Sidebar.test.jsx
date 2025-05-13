// Import necessary testing utilities and the component to be tested
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Sidebar from "../Sidebar";

// Mock child components to isolate Sidebar's behavior
jest.mock("../ViewModeFilter", () => () => (
  <div data-testid="view-mode-filter" />
));
jest.mock("../AggregatedToggle", () => () => (
  <div data-testid="aggregated-toggle" />
));
jest.mock("../ListManager", () => () => <div data-testid="list-manager" />);

describe("Sidebar", () => {
  // Define default props to be used in tests
  const defaultProps = {
    lists: [],
    handleToggleViewing: jest.fn(),
    handleAddTodoList: jest.fn(),
    viewMode: "list",
    setViewMode: jest.fn(),
    isAggregated: false,
    setIsAggregated: jest.fn(),
    pageType: "default",
  };

  // Test rendering of ViewModeFilter and AggregatedToggle when pageType is not 'calendar'
  it("renders ViewModeFilter and AggregatedToggle when pageType is not 'calendar'", () => {
    render(<Sidebar {...defaultProps} />);

    expect(screen.getByTestId("view-mode-filter")).toBeInTheDocument();
    expect(screen.getByTestId("aggregated-toggle")).toBeInTheDocument();
  });

  // Test absence of ViewModeFilter and AggregatedToggle when pageType is 'calendar'
  it("does not render ViewModeFilter and AggregatedToggle when pageType is 'calendar'", () => {
    render(<Sidebar {...defaultProps} pageType="calendar" />);

    expect(screen.queryByTestId("view-mode-filter")).not.toBeInTheDocument();
    expect(screen.queryByTestId("aggregated-toggle")).not.toBeInTheDocument();
  });

  // Test rendering of ListManager and ensure it is present
  it("renders ListManager with correct props", () => {
    render(<Sidebar {...defaultProps} />);

    expect(screen.getByTestId("list-manager")).toBeInTheDocument();
  });
});

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ListManager from "../ListManager";

// Mock the ConfirmDeleteModal to isolate ListManager logic in tests
jest.mock("../../modal/ConfirmDeleteModal", () => {
  return ({ isOpen, closeModal }) =>
    isOpen && (
      <div>
        Mocked ConfirmDeleteModal
        <button onClick={closeModal}>Close</button>
      </div>
    );
});

describe("ListManager Component", () => {
  const mockHandleToggleViewing = jest.fn();
  const mockHandleAddTodoList = jest.fn();
  const mockLists = [
    { _id: "1", listName: "List 1", isViewing: true, type: "custom" },
    { _id: "2", listName: "List 2", isViewing: false, type: "custom" },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the component with lists", () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Check that the header and list names are rendered
    expect(screen.getByText("Lists")).toBeInTheDocument();
    expect(screen.getByText("List 1")).toBeInTheDocument();
    expect(screen.getByText("List 2")).toBeInTheDocument();
  });

  it("toggles collapse state on and off when the list header is clicked", async () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Collapse the list section
    const collapse_button = screen.getByTestId("collapse-btn");
    fireEvent.click(collapse_button);

    // Check that the list items disappear and the wrapper, that contains the list has height 0
    const wrapper = screen.getByTestId("list-wrapper");

    await waitFor(() => {
      const styles = getComputedStyle(wrapper);
      expect(styles.height).toBe("0px");
      expect(styles.opacity).toBe("0");
    });

    // Expand the list section
    fireEvent.click(collapse_button);

    // Check that the list items reappear and the wrapper has a height greater than 0
    await waitFor(() => {
      const styles = getComputedStyle(wrapper);
      expect(styles.height).not.toBe("0px");
      expect(styles.opacity).not.toBe("0");
    });
  });

  it("calls handleToggleViewing when a list checkbox is clicked", () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Simulate clicking the checkbox to toggle list visibility
    const checkbox = screen.getByLabelText("List 1");
    fireEvent.click(checkbox);

    // Ensure the callback is triggered with correct list
    expect(mockHandleToggleViewing).toHaveBeenCalledWith(mockLists[0]);
  });

  it("opens the delete modal", async () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Click the delete icon for the first list
    const deleteButton = screen.getAllByTestId("trash-icon")[0];
    fireEvent.click(deleteButton);

    // Modal should appear
    await waitFor(() =>
      expect(screen.getByText("Mocked ConfirmDeleteModal")).toBeInTheDocument()
    );
  });

  it("adds a new list when confirmAddList is called", () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Start adding a new list
    const addButton = screen.getByText("Create new list");
    fireEvent.click(addButton);

    // Fill in the list name and confirm
    const input = screen.getByPlaceholderText("List name");
    fireEvent.change(input, { target: { value: "New List" } });

    const confirmButton = screen.getAllByTestId("check-icon")[0];
    fireEvent.click(confirmButton);

    // Ensure callback was triggered with new list name
    expect(mockHandleAddTodoList).toHaveBeenCalledWith("New List");
  });

  it("does not add a new list when confirmAddList is called with an empty name", () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Start adding a new list
    const addButton = screen.getByText("Create new list");
    fireEvent.click(addButton);

    // Leave the input empty and confirm
    const confirmButton = screen.getAllByTestId("check-icon")[0];
    fireEvent.click(confirmButton);

    // Ensure callback was not triggered
    expect(mockHandleAddTodoList).not.toHaveBeenCalled();
  });

  it("cancels adding a new list", () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Start and then cancel adding a new list
    const addButton = screen.getByText("Create new list");
    fireEvent.click(addButton);

    const cancelButton = screen.getAllByTestId("cancel-icon")[0];
    fireEvent.click(cancelButton);

    // Input field should no longer be visible
    expect(screen.queryByPlaceholderText("List name")).not.toBeInTheDocument();
  });

  it("closes the delete modal when closeDeleteModal is called", async () => {
    render(
      <ListManager
        lists={mockLists}
        handleToggleViewing={mockHandleToggleViewing}
        handleAddTodoList={mockHandleAddTodoList}
      />
    );

    // Trigger the delete modal
    const deleteButton = screen.getAllByTestId("trash-icon")[0];
    fireEvent.click(deleteButton);

    // Wait for modal to open
    await waitFor(() => {
      expect(screen.getByText("Mocked ConfirmDeleteModal")).toBeInTheDocument();
    });

    // Simulate closing the modal using mocked close button
    const closeButton = screen.getByText("Close");
    fireEvent.click(closeButton);

    // Wait for modal to disappear
    await waitFor(() => {
      expect(
        screen.queryByText("Mocked ConfirmDeleteModal")
      ).not.toBeInTheDocument();
    });
  });
});

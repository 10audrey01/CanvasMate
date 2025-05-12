import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ConfirmDeleteModal from "@/components/ui/modal/ConfirmDeleteModal";

// Dummy data
const dummyList = { _id: "list1", listName: "Test List" };
const dummyTask = { _id: "task1", taskName: "Test Task" };
const dummySubtask = { _id: "subtask1", name: "Test Subtask" };

const mockCloseModal = jest.fn();
const mockDeleteTodoList = jest.fn();

jest.mock("@/contexts/TodoListContext", () => {
    return {
        useTodoListsContext: jest.fn().mockReturnValue({
            deleteTodoList: jest.fn(),
            deleteTask: jest.fn(),
            deleteSubtask: jest.fn(),
        }),
        TodoListsProvider: ({ children }) => <>{children}</>,
    };
});

jest.mock("@/contexts/ThemeContext", () => ({
    useTheme: () => ({ theme: "light" }),
}));

describe("ConfirmDeleteModal", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders with list name and calls deleteTodoList", async () => {
        render(
            <ConfirmDeleteModal
                isOpen={true}
                closeModal={mockCloseModal}
                list={dummyList}
            />
        );

        const listName = await screen.findByText((content, element) =>
            element?.textContent?.includes("Test List")
        );


        expect(screen.getByText("Are you sure?")).toBeInTheDocument();
        expect(listName).toBeInTheDocument();

        fireEvent.click(screen.getByText("Delete"));

        expect(mockDeleteTodoList).toHaveBeenCalledWith("list1");
        expect(mockCloseModal).toHaveBeenCalled();
    })
});

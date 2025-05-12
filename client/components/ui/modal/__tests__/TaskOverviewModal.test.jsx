import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TaskOverviewModal from "@/components/ui/modal/TaskOverviewModal";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import "@testing-library/jest-dom";

const mockCloseModal = jest.fn();
const mockEditTask = jest.fn();
const mockEditSubtask = jest.fn();

// Mock the useTodoListsContext hook
jest.mock('@/contexts/TodoListContext', () => ({
  useTodoListsContext: () => ({
    editTask: mockEditTask,
    editSubtask: mockEditSubtask,
  }),
}));

// Test data for task and list
const mockList = { _id: 'list1' };
const mockTask = {
  _id: 'task1',
  taskName: 'Test Task',
  description: 'Test task description',
  priority: 'Medium',
  dueDate: '2025-12-31',
  startTime: '2025-12-01T10:00:00',
  endTime: '2025-12-01T12:00:00',
  subtasks: [],
};

describe('TaskOverviewModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when open', async () => {
    render(
      <TaskOverviewModal
        isOpen={true}
        closeModal={mockCloseModal}
        list={mockList}
        task={mockTask}
      />
    );

    // Wait for the modal to fully render
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /Test Task/ })).toBeInTheDocument();
      expect(screen.getByText('Test task description')).toBeInTheDocument();
      expect(screen.getByText('Priority')).toBeInTheDocument();
    });
  });


  it('handles task name change when editing', async () => {
    render(
      <TaskOverviewModal
        isOpen={true}
        closeModal={mockCloseModal}
        list={mockList}
        task={mockTask}
      />
    );

    fireEvent.click(screen.getByTitle('Edit'));
    fireEvent.change(screen.getByPlaceholderText('No name'), {
      target: { value: 'Updated Task Name' },
    });
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockEditTask).toHaveBeenCalledTimes(1);
    });
  });

  it('handles description change', async () => {
    render(<TaskOverviewModal isOpen={true} closeModal={mockCloseModal} list={mockList} task={mockTask} />);

    fireEvent.click(screen.getByTitle('Edit'));
    fireEvent.change(screen.getByPlaceholderText('Enter task description'), {
      target: { value: 'New description' },
    });
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockEditTask).toHaveBeenCalledWith('list1', 'task1', expect.objectContaining({
        description: 'New description'
      }));
    });
  });

  it('handles priority change', async () => {
    render(<TaskOverviewModal isOpen={true} closeModal={mockCloseModal} list={mockList} task={mockTask} />);

    fireEvent.click(screen.getByTitle('Edit'));
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'High' },
    });

    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockEditTask).toHaveBeenCalledWith('list1', 'task1', expect.objectContaining({
        priority: 'High'
      }));
    });
  });

  it('Clicking the pencil icon toggles editing mode', () => {
    render(<TaskOverviewModal task={mockTask} isOpen={true} onClose={() => {}} />);

    // Initially, editing mode should not show the text input
    expect(screen.queryByPlaceholderText('Enter task description')).not.toBeInTheDocument();

    // Click the edit (pencil) button
    fireEvent.click(screen.getByTitle('Edit'));

    // Now editing fields should appear
    expect(screen.getByPlaceholderText('Enter task description')).toBeInTheDocument();
    expect(screen.getByDisplayValue(mockTask.taskName)).toBeInTheDocument();
  });
});

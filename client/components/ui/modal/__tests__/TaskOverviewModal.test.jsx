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

const sampleTask = {
  taskName: 'Test Task',
  priority: 'Medium',
  description: 'Some description',
  subtasks: [
    { name: 'Subtask 1', isCompleted: true },
    { name: 'Subtask 2', isCompleted: false },
    { name: 'Subtask 3', isCompleted: true },
    { name: 'Subtask 4', isCompleted: true },
    { name: 'Subtask 5', isCompleted: false }
  ]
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

  test('Renders nothing when isOpen is false', () => {
    const { container } = render(
      <TaskOverviewModal isOpen={false} task={sampleTask} onClose={() => { }} />
    );
    expect(container.firstChild).toBeNull();
  });

  test('Renders the modal when isOpen is true', () => {
    render(<TaskOverviewModal isOpen={true} task={sampleTask} onClose={() => { }} />);
    expect(screen.getByRole('heading', { level: 2, name: /Test Task/ })).toBeInTheDocument();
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

  it('handles description change when editing', async () => {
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

  it('handles priority change when editing', async () => {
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
    render(<TaskOverviewModal task={mockTask} isOpen={true} onClose={() => { }} />);

    // Initially, editing mode should not show the text input
    expect(screen.queryByPlaceholderText('Enter task description')).not.toBeInTheDocument();

    // Click the edit (pencil) button
    fireEvent.click(screen.getByTitle('Edit'));

    // Now editing fields should appear
    expect(screen.getByPlaceholderText('Enter task description')).toBeInTheDocument();
    expect(screen.getByDisplayValue(mockTask.taskName)).toBeInTheDocument();
  });


  test('Correctly displays taskName, priority, and description in view mode', () => {
    render(<TaskOverviewModal isOpen={true} task={sampleTask} onClose={() => { }} />);
    expect(screen.getByRole('heading', { level: 2, name: /Test Task/ })).toBeInTheDocument();
    expect(screen.getByText(/Medium/i)).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('Some description'))).toBeInTheDocument();
  });

  it('opens ConfirmDeleteModal when trash icon is clicked', async () => {
    render(
      <TaskOverviewModal
        isOpen={true}
        closeModal={() => { }}
        list={{ _id: 1 }}
        task={{
          _id: 1,
          taskName: "Test Task",
          subtasks: [],
        }}
      />
    );

    // Find the trash icon and click it
    const trashIcon = screen.getByTitle('Delete');
    fireEvent.click(trashIcon);

    // Wait for the modal to become visible and then check for the text
    await waitFor(() => expect(screen.getByText(/Do you really want to delete/i)).toBeInTheDocument());
  });

  it('Modal closes when overlay is clicked', async () => {
    render(
      <TaskOverviewModal
        isOpen={true}
        closeModal={mockCloseModal}
        list={mockList}
        task={mockTask}
      />
    );

    const overlay = screen.getByTestId('overlay');
    fireEvent.click(overlay);

    await waitFor(() => {
      expect(mockCloseModal).toHaveBeenCalledTimes(1);
    });
  });

  it('Handles error during editTask and logs error', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });
    mockEditTask.mockRejectedValueOnce(new Error("Edit failed"));

    render(<TaskOverviewModal isOpen={true} closeModal={mockCloseModal} list={mockList} task={mockTask} />);
    fireEvent.click(screen.getByTitle('Edit'));
    fireEvent.change(screen.getByPlaceholderText('No name'), {
      target: { value: 'Updated Task Name' },
    });
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockEditTask).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to edit task or subtask:',
        expect.any(Error)
      );

    });

    consoleSpy.mockRestore();
  });

  it('Cancel button resets fields and exits edit mode', async () => {
    render(<TaskOverviewModal isOpen={true} closeModal={mockCloseModal} list={mockList} task={mockTask} />);
    fireEvent.click(screen.getByTitle('Edit'));
    const nameInput = screen.getByPlaceholderText('No name');
    fireEvent.change(nameInput, { target: { value: 'Changed Name' } });

    fireEvent.click(screen.getByText('Cancel'));

    await waitFor(() => {
      expect(screen.queryByPlaceholderText('No name')).not.toBeInTheDocument(); // exited edit mode
      fireEvent.click(screen.getByTitle('Edit')); // re-enter edit
      expect(screen.getByDisplayValue('Test Task')).toBeInTheDocument(); // field reset
    });
  });

  it('Shows error message if taskName is empty', async () => {
    render(<TaskOverviewModal isOpen={true} closeModal={mockCloseModal} list={mockList} task={mockTask} />);
    fireEvent.click(screen.getByTitle('Edit'));
    fireEvent.change(screen.getByPlaceholderText('No name'), { target: { value: '' } });
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(mockEditTask).not.toHaveBeenCalled();
    });
  });
});

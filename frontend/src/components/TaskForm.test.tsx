import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from './TaskForm';
import { Task } from '../types';

describe('TaskForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  const mockTask: Task = {
    id: 1,
    title: 'Existing task',
    description: 'Existing description',
    completed: true,
    created_at: '2024-01-01T12:00:00Z',
    updated_at: '2024-01-02T12:00:00Z',
  };

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
    jest.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('create mode (task is null)', () => {
    it('renders "Create New Task" heading and "Create Task" button', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByRole('heading', { name: /create new task/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create task/i })).toBeInTheDocument();
    });

    it('does not show completed checkbox', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.queryByLabelText(/completed/i)).not.toBeInTheDocument();
    });

    it('renders empty title and description inputs', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByLabelText(/title \*/i)).toHaveValue('');
      expect(screen.getByLabelText(/description/i)).toHaveValue('');
    });

    it('calls onSubmit with title and description when form is submitted', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title \*/i), 'New task title');
      await user.type(screen.getByLabelText(/description/i), 'New task description');
      await user.click(screen.getByRole('button', { name: /create task/i }));

      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'New task title',
        description: 'New task description',
        completed: false,
      });
    });

    it('trims title and description on submit', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title \*/i), '  Trimmed title  ');
      await user.type(screen.getByLabelText(/description/i), '  Trimmed description  ');
      await user.click(screen.getByRole('button', { name: /create task/i }));

      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'Trimmed title',
        description: 'Trimmed description',
        completed: false,
      });
    });

    it('shows alert and does not call onSubmit when title is empty', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/description/i), 'Only description');
      await user.click(screen.getByRole('button', { name: /create task/i }));

      expect(window.alert).toHaveBeenCalledWith('Title is required!');
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows alert and does not call onSubmit when title is only whitespace', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title \*/i), '   ');
      await user.click(screen.getByRole('button', { name: /create task/i }));

      expect(window.alert).toHaveBeenCalledWith('Title is required!');
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('update mode (task is provided)', () => {
    it('renders "Update Task" heading and "Update Task" button', () => {
      render(<TaskForm task={mockTask} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByRole('heading', { name: /update task/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /update task/i })).toBeInTheDocument();
    });

    it('pre-fills title, description, and completed from task', () => {
      render(<TaskForm task={mockTask} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByLabelText(/title \*/i)).toHaveValue('Existing task');
      expect(screen.getByLabelText(/description/i)).toHaveValue('Existing description');
      expect(screen.getByLabelText(/completed/i)).toBeChecked();
    });

    it('shows completed checkbox', () => {
      render(<TaskForm task={mockTask} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByLabelText(/completed/i)).toBeInTheDocument();
    });

    it('calls onSubmit with updated data including completed', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={mockTask} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.clear(screen.getByLabelText(/title \*/i));
      await user.type(screen.getByLabelText(/title \*/i), 'Updated title');
      await user.click(screen.getByLabelText(/completed/i)); // uncheck
      await user.click(screen.getByRole('button', { name: /update task/i }));

      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'Updated title',
        description: 'Existing description',
        completed: false,
      });
    });

    it('pre-fills correctly when task has no description', () => {
      const taskNoDesc: Task = { ...mockTask, description: undefined };
      render(<TaskForm task={taskNoDesc} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByLabelText(/description/i)).toHaveValue('');
    });
  });

  describe('cancel behavior', () => {
    it('calls onCancel when Cancel button is clicked', async () => {
      const user = userEvent.setup();
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('form elements', () => {
    it('renders title and description inputs with correct labels', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByLabelText(/title \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    });

    it('renders Cancel button', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('has task-form class on form', () => {
      render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      expect(document.querySelector('form.task-form')).toBeInTheDocument();
    });
  });
});

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksAPI } from '../utils/api';
import { Task, TaskStats, PaginatedResponse } from '../types';
import TaskItem from './TaskItem';
import TaskForm from './TaskForm';
import './TaskList.css';

const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [prevPage, setPrevPage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const navigate = useNavigate();

  const fetchTasks = async (page: number = 1) => {
    try {
      setLoading(true);
      setError('');
      const data: PaginatedResponse<Task> = await tasksAPI.getTasks(page);
      setTasks(data.results);
      setNextPage(data.next);
      setPrevPage(data.previous);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error fetching tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await tasksAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    fetchTasks(currentPage);
    fetchStats();
  }, [currentPage]);

  const handleCreate = async (taskData: { title: string; description?: string }) => {
    try {
      await tasksAPI.createTask(taskData);
      setShowForm(false);
      // Navigate to page 1 to see the newly created task (newest tasks appear first)
      setCurrentPage(1);
      fetchTasks(1);
      fetchStats();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error creating task');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.deleteTask(id);
        fetchTasks(currentPage);
        fetchStats();
      } catch (err: any) {
        setError(err.response?.data?.error || 'Error deleting task');
      }
    }
  };

  const handleComplete = async (id: number, currentCompleted: boolean) => {
    try {
      if (currentCompleted) {
        // Mark as incomplete using update endpoint
        await tasksAPI.updateTask(id, { completed: false });
      } else {
        // Mark as complete using complete endpoint
        await tasksAPI.completeTask(id);
      }
      fetchTasks(currentPage);
      fetchStats();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error updating task');
    }
  };

  const handleEdit = (task: Task) => {
    navigate(`/tasks/${task.id}?edit=true`);
  };

  const handleTaskClick = (task: Task) => {
    navigate(`/tasks/${task.id}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (showForm) {
    return (
      <div className="container">
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? (data) => handleCreate(data) : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="App">
            {/* <button
        type="button"
        onClick={() => {
          throw new Error("Sentry Test Error - Frontend");
        }}
      >
        Break the world
      </button> */}
      <div className="container">
        <div className="header">
          <h1>Task Manager</h1>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Statistics Section */}
        {stats && (
          <div className="stats-section">
            <h2>Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.completed}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.pending}</div>
                <div className="stat-label">Pending</div>
              </div>
            </div>
          </div>
        )}

        <div className="actions-bar">
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Create New Task
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Create your first task!</p>
          </div>
        ) : (
          <>
            <div className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onEdit={() => handleEdit(task)}
                  onDelete={() => handleDelete(task.id)}
                  onToggle={() => handleComplete(task.id, task.completed)}
                  onClick={() => handleTaskClick(task)}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="pagination">
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={!prevPage}
              >
                Previous
              </button>
              <span className="page-info">Page {currentPage}</span>
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={!nextPage}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskList;

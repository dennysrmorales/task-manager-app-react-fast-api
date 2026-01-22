import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { tasksAPI } from '../utils/api';
import { Task, ActivityLog } from '../types';
import TaskForm from './TaskForm';
import './TaskDetail.css';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [task, setTask] = useState<Task | null>(null);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isEditing = searchParams.get('edit') === 'true';

  useEffect(() => {
    if (id) {
      fetchTask();
      fetchActivityLog();
    }
  }, [id]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await tasksAPI.getTask(Number(id));
      setTask(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error fetching task');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLog = async () => {
    try {
      const data = await tasksAPI.getActivityLog(Number(id));
      setActivityLog(data);
    } catch (err) {
      console.error('Error fetching activity log:', err);
    }
  };

  const handleUpdate = async (taskData: Partial<Task>) => {
    if (!task) return;
    try {
      await tasksAPI.updateTask(task.id, taskData);
      // Remove edit parameter from URL if present
      if (searchParams.get('edit') === 'true') {
        navigate(`/tasks/${task.id}`, { replace: true });
      }
      // Skip edit check when refreshing after update
      fetchTask();
      fetchActivityLog();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error updating task');
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.deleteTask(task.id);
        navigate('/tasks');
      } catch (err: any) {
        alert(err.response?.data?.error || 'Error deleting task');
      }
    }
  };

  const handleComplete = async () => {
    if (!task) return;
    try {
      if (task.completed) {
        // Mark as incomplete using update endpoint
        await tasksAPI.updateTask(task.id, { completed: false });
      } else {
        // Mark as complete using complete endpoint
        await tasksAPI.completeTask(task.id);
      }
      fetchTask();
      fetchActivityLog();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error updating task');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // If editing and task is loaded, show form immediately (even if still loading activity log)
  if (isEditing && task) {
    return (
      <div className="container">
        <TaskForm
          task={task}
          onSubmit={handleUpdate}
          onCancel={() => {
            navigate(`/tasks/${task.id}`, { replace: true });
          }}
        />
      </div>
    );
  }

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (error) {
    return <div className="container error-message">{error}</div>;
  }

  if (!task) {
    return <div className="container">Task not found</div>;
  }

  return (
    <div className="App">
      <div className="container">
        <div className="detail-header">
          <button className="btn btn-secondary" onClick={() => navigate('/tasks')}>
            ← Back to Tasks
          </button>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="task-detail">
          <div className="task-info">
            <h1 className="task-title">{task.title}</h1>
            {task.description && <p className="description">{task.description}</p>}
            <div className="meta-info">
              <div className="meta-item">
                <strong>Status:</strong>{' '}
                <span className={task.completed ? 'completed' : 'pending'}>
                  {task.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
              <div className="meta-item">
                <strong>Created:</strong> {formatDate(task.created_at)}
              </div>
              <div className="meta-item">
                <strong>Updated:</strong> {formatDate(task.updated_at)}
              </div>
            </div>
          </div>

          <div className="task-actions">
            <button className="btn btn-primary" onClick={() => navigate(`/tasks/${task.id}?edit=true`)}>
              Edit Task
            </button>
            <button
              className={`btn ${task.completed ? 'btn-secondary' : 'btn-success'}`}
              onClick={handleComplete}
            >
              {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete Task
            </button>
          </div>

          <div className="activity-log">
            <h3>Activity Log</h3>
            {activityLog.length === 0 ? (
              <p className="no-activity">No activity recorded</p>
            ) : (
              <ul className="activity-list">
                {activityLog.map((activity) => (
                  <li key={activity.id} className="activity-item">
                    <div className="activity-time">{formatDate(activity.timestamp)}</div>
                    <div className="activity-action">
                      {activity.action === 'created' && 'Task created'}
                      {activity.action === 'completed' && 'Task marked as completed'}
                      {activity.action === 'status_change' && (
                        <>
                          Status changed from{' '}
                          <span className={activity.old_status ? 'completed' : 'pending'}>
                            {activity.old_status ? 'Completed' : 'Pending'}
                          </span>{' '}
                          to{' '}
                          <span className={activity.new_status ? 'completed' : 'pending'}>
                            {activity.new_status ? 'Completed' : 'Pending'}
                          </span>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;

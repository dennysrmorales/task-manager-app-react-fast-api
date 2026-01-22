import axios from 'axios';
import { Task, TaskStats, LoginResponse, PaginatedResponse, ActivityLog } from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on 401 from login endpoint - let the login component handle it
    const url = error.config?.url || '';
    const isLoginEndpoint = url.includes('auth/login');
    
    // Only redirect on 401 if it's NOT from the login endpoint and we're not already on login page
    if (error.response?.status === 401 && !isLoginEndpoint) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', { email, password });
    return response.data;
  },
};

export const tasksAPI = {
  getTasks: async (page: number = 1, pageSize?: number): Promise<PaginatedResponse<Task>> => {
    const pageSizeParam = pageSize ? `&pageSize=${pageSize}` : '';
    const response = await api.get<PaginatedResponse<Task>>(`/tasks/?page=${page}${pageSizeParam}`);
    return response.data;
  },

  getTask: async (id: number): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}/`);
    return response.data;
  },

  createTask: async (task: { title: string; description?: string }): Promise<Task> => {
    const response = await api.post<Task>('/tasks/', task);
    return response.data;
  },

  updateTask: async (id: number, task: Partial<Task>): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}/`, task);
    return response.data;
  },

  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}/`);
  },

  completeTask: async (id: number): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}/complete/`);
    return response.data;
  },

  getStats: async (): Promise<TaskStats> => {
    const response = await api.get<TaskStats>('/tasks/stats/');
    return response.data;
  },

  getActivityLog: async (id: number): Promise<ActivityLog[]> => {
    const response = await api.get<ActivityLog[]>(`/tasks/${id}/activity/`);
    return response.data;
  },
};

export default api;

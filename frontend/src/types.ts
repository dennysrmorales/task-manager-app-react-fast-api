export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  task: number;
  old_status: boolean | null;
  new_status: boolean | null;
  timestamp: string;
  action: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
}

export interface LoginResponse {
  token: string;
  user_id: number;
  email: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

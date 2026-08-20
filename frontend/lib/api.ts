import axios from 'axios';
import { useAuthStore } from './store';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

// Attach the JWT to every request once the user is logged in.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token expires/is invalid, the API returns 401 -> log the user out
// and send them back to /login instead of showing a broken dashboard.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export interface Attachment {
  url: string;
  fileName: string;
  publicId?: string;
}

export interface Weather {
  location: string;
  temperature: number | null;
  feelsLike: number | null;
  description: string | null;
  icon: string | null;
  humidity: number | null;
  windSpeed: number | null;
  available: boolean;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  location: string;
  attachments: Attachment[];
  weather?: Weather | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTasks {
  data: Task[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface TaskQuery {
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDateFrom?: string;
  dueDateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post('/auth/register', data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then((r) => r.data),
};

export const tasksApi = {
  list: (query: TaskQuery): Promise<PaginatedTasks> =>
    api.get('/tasks', { params: query }).then((r) => r.data),
  get: (id: string): Promise<Task> => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (formData: FormData): Promise<Task> =>
    api.post('/tasks', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  update: (id: string, formData: FormData): Promise<Task> =>
    api.patch(`/tasks/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  remove: (id: string) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export const weatherApi = {
  preview: (location: string) => api.get('/weather', { params: { location } }).then((r) => r.data),
};

// Small helper: turn a Task-like object + optional File into a multipart FormData
// body matching what the NestJS FileInterceptor('file') expects.
export function toTaskFormData(
  fields: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    location: string;
  }>,
  file?: File | null,
) {
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      fd.append(key, value as string);
    }
  });
  if (file) fd.append('file', file);
  return fd;
}

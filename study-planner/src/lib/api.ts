const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

function setToken(token: string): void {
  localStorage.setItem('auth_token', token);
}

function clearToken(): void {
  localStorage.removeItem('auth_token');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }

  return json.data as T;
}

export const api = {
  async get<T = any>(path: string): Promise<T> { return request<T>('GET', path); },
  async post<T = any>(path: string, body?: any): Promise<T> { return request<T>('POST', path, body); },
  async put<T = any>(path: string, body?: any): Promise<T> { return request<T>('PUT', path, body); },
  async delete<T = any>(path: string): Promise<T> { return request<T>('DELETE', path); },

  // Auth
  async signup(email: string, password: string, display_name: string) {
    const data = await request<{ token: string; user: User }>(
      'POST', '/auth/signup', { email, password, display_name }
    );
    setToken(data.token);
    return data.user;
  },

  async login(email: string, password: string) {
    const data = await request<{ token: string; user: User }>(
      'POST', '/auth/login', { email, password }
    );
    setToken(data.token);
    return data.user;
  },

  async logout() {
    try {
      await request('POST', '/auth/logout');
    } finally {
      clearToken();
    }
  },

  async me(): Promise<User> {
    const data = await request<{ user: User }>('GET', '/auth/me');
    return (data as any).user;
  },

  getToken,
  setToken,
  clearToken,

  // Tasks
  async getTasks(): Promise<Task[]> {
    return request<Task[]>('GET', '/tasks');
  },

  async createTask(task: CreateTask): Promise<Task> {
    return request<Task>('POST', '/tasks', task);
  },

  async updateTask(id: number | string, data: Partial<CreateTask>): Promise<Task> {
    return request<Task>('PUT', `/tasks/${id}`, data);
  },

  async deleteTask(id: number | string): Promise<void> {
    await request('DELETE', `/tasks/${id}`);
  },

  // Exams
  async getExams(): Promise<Exam[]> {
    return request<Exam[]>('GET', '/exams');
  },

  async createExam(exam: CreateExam): Promise<Exam> {
    return request<Exam>('POST', '/exams', exam);
  },

  async updateExam(id: number | string, data: Partial<CreateExam>): Promise<Exam> {
    return request<Exam>('PUT', `/exams/${id}`, data);
  },

  async deleteExam(id: number | string): Promise<void> {
    await request('DELETE', `/exams/${id}`);
  },
};

// Types
export interface User {
  id: number;
  email: string;
  display_name: string | null;
  role?: 'student' | 'teacher';
  created_at: string;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  subject: string;
  due_date: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'done';
  exam_id: number | null;
  created_at: string;
}

export interface CreateTask {
  title: string;
  subject?: string;
  due_date?: string;
  priority?: 'low' | 'medium' | 'high';
  status?: 'todo' | 'done';
  exam_id?: number | null;
}

export interface Exam {
  id: number;
  user_id: number;
  subject: string;
  exam_date: string;
  notes: string;
  task_ids: number[];
  created_at: string;
}

export interface CreateExam {
  subject: string;
  date: string;
  notes?: string;
  task_ids?: number[];
}

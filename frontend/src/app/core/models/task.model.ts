export type TaskPriority =
  'Low' | 'Medium' | 'High' | 'Critical';

export interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  createdAt: string;
  dueDate: string | null;
  position: number;
  boardStatusId: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
  boardStatusId: number;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
}

export interface MoveTaskRequest {
  targetStatusId: number;
  position: number;
}
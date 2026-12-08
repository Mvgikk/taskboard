export interface Project {
  id: number;
  name: string;
  key: string;
  description: string | null;
  createdAt: string;
}

export interface CreateProjectRequest {
  name: string;
  key: string;
  description?: string | null;
}

export interface UpdateProjectRequest {
  name: string;
  key: string;
  description?: string | null;
}
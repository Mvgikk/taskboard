import { Project } from './project.model';
import { TaskItem } from './task.model';

export interface BoardColumn {
  id: number;
  name: string;
  color: string;
  position: number;
  tasks: TaskItem[];
}

export interface KanbanBoard {
  project: Project;
  columns: BoardColumn[];
}
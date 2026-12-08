import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import {
  TaskItem,
  CreateTaskRequest,
  UpdateTaskRequest,
  MoveTaskRequest
} from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private readonly http = inject(HttpClient);

  private getUrl(projectId: number) {
    return `${environment.apiUrl}/projects/${projectId}/tasks`;
  }

  getAll(projectId: number) {
    return this.http.get<TaskItem[]>(
      this.getUrl(projectId)
    );
  }

  getById(projectId: number, id: number) {
    return this.http.get<TaskItem>(
      `${this.getUrl(projectId)}/${id}`
    );
  }

  create(projectId: number, request: CreateTaskRequest) {
    return this.http.post<TaskItem>(
      this.getUrl(projectId),
      request
    );
  }

  update(
    projectId: number,
    id: number,
    request: UpdateTaskRequest
  ) {
    return this.http.put<TaskItem>(
      `${this.getUrl(projectId)}/${id}`,
      request
    );
  }

  delete(projectId: number, id: number) {
    return this.http.delete<void>(
      `${this.getUrl(projectId)}/${id}`
    );
  }

  move(
    projectId: number,
    id: number,
    request: MoveTaskRequest
  ) {
    return this.http.patch<TaskItem>(
      `${this.getUrl(projectId)}/${id}/move`,
      request
    );
  }
}
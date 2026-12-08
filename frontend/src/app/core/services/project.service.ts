import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';

import {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest
} from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  getAll() {
    return this.http.get<Project[]>(this.apiUrl);
  }

  getById(id: number) {
    return this.http.get<Project>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateProjectRequest) {
    return this.http.post<Project>(this.apiUrl, request);
  }

  update(id: number, request: UpdateProjectRequest) {
    return this.http.put<Project>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
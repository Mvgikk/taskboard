import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import {
  BoardStatus,
  CreateBoardStatusRequest,
  UpdateBoardStatusRequest,
  ReorderBoardStatusesRequest
} from '../models/board-status.model';

@Injectable({
  providedIn: 'root'
})
export class BoardStatusService {

  private readonly http = inject(HttpClient);

  private getUrl(projectId: number) {
    return `${environment.apiUrl}/projects/${projectId}/statuses`;
  }

  getAll(projectId: number) {
    return this.http.get<BoardStatus[]>(
      this.getUrl(projectId)
    );
  }

  getById(projectId: number, id: number) {
    return this.http.get<BoardStatus>(
      `${this.getUrl(projectId)}/${id}`
    );
  }

  create(projectId: number, request: CreateBoardStatusRequest) {
    return this.http.post<BoardStatus>(
      this.getUrl(projectId),
      request
    );
  }

  update(
    projectId: number,
    id: number,
    request: UpdateBoardStatusRequest
  ) {
    return this.http.put<BoardStatus>(
      `${this.getUrl(projectId)}/${id}`,
      request
    );
  }

  delete(projectId: number, id: number) {
    return this.http.delete<void>(
      `${this.getUrl(projectId)}/${id}`
    );
  }

  reorder(
    projectId: number,
    request: ReorderBoardStatusesRequest
  ) {
    return this.http.put<BoardStatus[]>(
      `${this.getUrl(projectId)}/reorder`,
      request
    );
  }
}
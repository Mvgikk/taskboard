import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { KanbanBoard } from '../models/board.model';

@Injectable({
  providedIn: 'root'
})
export class BoardService {

  private readonly http = inject(HttpClient);

  getBoard(projectId: number) {
    return this.http.get<KanbanBoard>(
      `${environment.apiUrl}/projects/${projectId}/board`
    );
  }
}
import { Component, input } from '@angular/core';

import { BoardColumn as BoardColumnModel }
  from '../../../core/models/board.model';

import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-board-column',
  imports: [
    TaskCard
  ],
  templateUrl: './board-column.html',
  styleUrl: './board-column.scss'
})
export class BoardColumn {

  readonly column = input.required<BoardColumnModel>();

  readonly projectKey = input.required<string>();

}
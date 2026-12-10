import { Component, input, output } from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

import { BoardColumn as BoardColumnModel }
  from '../../../core/models/board.model';

import { TaskItem } from '../../../core/models/task.model';

import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-board-column',
  imports: [
    TaskCard,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ],
  templateUrl: './board-column.html',
  styleUrl: './board-column.scss'
})
export class BoardColumn {

  readonly column = input.required<BoardColumnModel>();

  readonly projectKey = input.required<string>();

  readonly createTask = output<number>();

  readonly editTask = output<TaskItem>();

  readonly deleteTask = output<TaskItem>();

  readonly editStatus = output<BoardColumnModel>();

  readonly deleteStatus = output<BoardColumnModel>();
}
import {
  Component,
  computed,
  input,
  output
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

import { TaskItem } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-card',
  imports: [
    DatePipe,
    MatIconModule,
    MatButtonModule,
    MatMenuModule
  ],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss'
})
export class TaskCard {

  readonly task = input.required<TaskItem>();

  readonly projectKey = input.required<string>();

  readonly editTask = output<TaskItem>();

  readonly deleteTask = output<TaskItem>();

  readonly taskKey = computed(() =>
    `${this.projectKey()}-${this.task().id}`
  );

  readonly priorityIcon = computed(() => {
    switch (this.task().priority) {
      case 'Critical':
        return 'keyboard_double_arrow_up';
      case 'High':
        return 'keyboard_arrow_up';
      case 'Medium':
        return 'remove';
      case 'Low':
        return 'keyboard_arrow_down';
    }
  });

  readonly priorityClass = computed(() =>
    this.task().priority.toLowerCase()
  );
}
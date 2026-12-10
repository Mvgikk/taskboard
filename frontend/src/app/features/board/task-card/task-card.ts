import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { TaskItem } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-card',
  imports: [
    DatePipe,
    MatIconModule
  ],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss'
})
export class TaskCard {

  readonly task = input.required<TaskItem>();

  readonly projectKey = input.required<string>();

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
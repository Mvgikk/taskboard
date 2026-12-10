import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import {
  TaskItem,
  TaskPriority
} from '../../../core/models/task.model';

import { BoardColumn } from '../../../core/models/board.model';
import { TaskService } from '../../../core/services/task.service';

export interface TaskDialogData {
  projectId: number;
  columns: BoardColumn[];
  defaultStatusId?: number;
  task?: TaskItem;
}

@Component({
  selector: 'app-task-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './task-dialog.html',
  styleUrl: './task-dialog.scss'
})
export class TaskDialog {

  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);

  private readonly dialogRef =
    inject(MatDialogRef<TaskDialog, TaskItem>);

  readonly data = inject<TaskDialogData>(MAT_DIALOG_DATA);

  readonly isEditMode = !!this.data.task;

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly priorities: TaskPriority[] = [
    'Low',
    'Medium',
    'High',
    'Critical'
  ];

  readonly form = this.fb.nonNullable.group({
    title: [
      this.data.task?.title ?? '',
      [
        Validators.required,
        Validators.maxLength(200),
        Validators.pattern(/\S/)
      ]
    ],

    description: [
      this.data.task?.description ?? '',
      Validators.maxLength(5000)
    ],

    priority: [
      this.data.task?.priority ?? 'Medium' as TaskPriority,
      Validators.required
    ],

    dueDate: [
      this.data.task?.dueDate?.slice(0, 10) ?? ''
    ],

    boardStatusId: [
      this.data.task?.boardStatusId ??
      this.data.defaultStatusId ??
      this.data.columns[0]?.id ??
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
    ]
  });

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const request = {
      title: value.title.trim(),
      description: value.description.trim() || null,
      priority: value.priority,
      dueDate: value.dueDate
        ? `${value.dueDate}T00:00:00Z`
        : null
    };

    this.saving.set(true);
    this.error.set(null);
    this.dialogRef.disableClose = true;

    const operation$ = this.data.task
      ? this.taskService.update(
          this.data.projectId,
          this.data.task.id,
          request
        )
      : this.taskService.create(
          this.data.projectId,
          {
            ...request,
            boardStatusId: value.boardStatusId
          }
        );

    operation$
      .pipe(
        finalize(() => {
          this.saving.set(false);
          this.dialogRef.disableClose = false;
        })
      )
      .subscribe({
        next: task => {
          this.dialogRef.close(task);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.error?.detail ??
            error.error?.message ??
            'Failed to save task.'
          );
        }
      });
  }
}
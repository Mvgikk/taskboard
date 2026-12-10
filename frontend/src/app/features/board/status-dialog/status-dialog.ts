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
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import {
  BoardStatus
} from '../../../core/models/board-status.model';

import {
  BoardColumn
} from '../../../core/models/board.model';

import {
  BoardStatusService
} from '../../../core/services/board-status.service';

export interface StatusDialogData {
  projectId: number;
  status?: BoardColumn;
}

@Component({
  selector: 'app-status-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './status-dialog.html',
  styleUrl: './status-dialog.scss'
})
export class StatusDialog {

  private readonly fb = inject(FormBuilder);
  private readonly statusService = inject(BoardStatusService);

  private readonly dialogRef =
    inject(MatDialogRef<StatusDialog, BoardStatus>);

  readonly data = inject<StatusDialogData>(MAT_DIALOG_DATA);

  readonly isEditMode = !!this.data.status;

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly colors = [
    '#94a3b8',
    '#64748b',
    '#3b82f6',
    '#6366f1',
    '#a855f7',
    '#ec4899',
    '#ef4444',
    '#f97316',
    '#f59e0b',
    '#22c55e',
    '#14b8a6',
    '#06b6d4'
  ];

  readonly form = this.fb.nonNullable.group({
    name: [
      this.data.status?.name ?? '',
      [
        Validators.required,
        Validators.maxLength(50),
        Validators.pattern(/\S/)
      ]
    ],

    color: [
      this.data.status?.color ?? '#94a3b8',
      [
        Validators.required,
        Validators.pattern(/^#[0-9A-Fa-f]{6}$/)
      ]
    ]
  });

  selectColor(color: string): void {
    this.form.controls.color.setValue(color);
  }

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const request = {
      name: value.name.trim(),
      color: value.color.toLowerCase()
    };

    this.saving.set(true);
    this.error.set(null);
    this.dialogRef.disableClose = true;

    const operation$ = this.data.status
      ? this.statusService.update(
          this.data.projectId,
          this.data.status.id,
          request
        )
      : this.statusService.create(
          this.data.projectId,
          request
        );

    operation$
      .pipe(
        finalize(() => {
          this.saving.set(false);
          this.dialogRef.disableClose = false;
        })
      )
      .subscribe({
        next: status => {
          this.dialogRef.close(status);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.error?.detail ??
            error.error?.message ??
            'Failed to save status.'
          );
        }
      });
  }
}
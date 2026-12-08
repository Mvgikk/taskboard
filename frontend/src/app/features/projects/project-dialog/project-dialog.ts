import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators }
  from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatFormFieldModule }
  from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { Project } from '../../../core/models/project.model';
import { ProjectService }
  from '../../../core/services/project.service';

@Component({
  selector: 'app-project-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './project-dialog.html',
  styleUrl: './project-dialog.scss'
})
export class ProjectDialog {

  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);

  private readonly dialogRef =
    inject(MatDialogRef<ProjectDialog, Project>);

  readonly project = inject<Project | null>(MAT_DIALOG_DATA);

  readonly isEditMode = this.project !== null;
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: [
      this.project?.name ?? '',
      [
        Validators.required,
        Validators.maxLength(100),
        Validators.pattern(/\S/)
      ]
    ],
    key: [
      this.project?.key ?? '',
      [
        Validators.required,
        Validators.maxLength(10),
        Validators.pattern(/^[A-Za-z][A-Za-z0-9]*$/)
      ]
    ],
    description: [
      this.project?.description ?? '',
      Validators.maxLength(1000)
    ]
  });

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const request = {
      name: value.name.trim(),
      key: value.key.trim().toUpperCase(),
      description: value.description.trim() || null
    };

    this.saving.set(true);
    this.error.set(null);

    this.dialogRef.disableClose = true;

    const operation$ = this.project
      ? this.projectService.update(this.project.id, request)
      : this.projectService.create(request);

    operation$
      .pipe(
        finalize(() => {
          this.saving.set(false);
          this.dialogRef.disableClose = false;
        })
      )
      .subscribe({
        next: project => {
          this.dialogRef.close(project);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.error?.detail ??
            error.error?.message ??
            'Failed to save project.'
          );
        }
      });
  }
}
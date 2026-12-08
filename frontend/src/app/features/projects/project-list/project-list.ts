import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule }
  from '@angular/material/progress-spinner';

import { MatDialog, MatDialogModule }
  from '@angular/material/dialog';

import { MatIconModule } from '@angular/material/icon';

import { MatSnackBar, MatSnackBarModule }
  from '@angular/material/snack-bar';

import { MatMenuModule } from '@angular/material/menu';

import { ProjectService }
  from '../../../core/services/project.service';

import { Project }
  from '../../../core/models/project.model';

import { ProjectDialog }
  from '../project-dialog/project-dialog';

import {
  ConfirmDialog,
  ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-project-list',
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatMenuModule
  ],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss'
})
export class ProjectList implements OnInit {

  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly projects = signal<Project[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);

    this.projectService.getAll().subscribe({
      next: projects => {
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load projects.');
        this.loading.set(false);
      }
    });
  }

  openCreateDialog(): void {
    this.openProjectDialog(null);
  }

  openEditDialog(project: Project): void {
    this.openProjectDialog(project);
  }

  private openProjectDialog(project: Project | null): void {
    const dialogRef = this.dialog.open<
      ProjectDialog,
      Project | null,
      Project
    >(ProjectDialog, {
      width: '480px',
      maxWidth: '95vw',
      data: project
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) {
        return;
      }

      this.loadProjects();

      this.showNotification(
        project
          ? 'Project updated successfully.'
          : 'Project created successfully.'
      );
    });
  }

  deleteProject(project: Project): void {
    const dialogRef = this.dialog.open<
      ConfirmDialog,
      ConfirmDialogData,
      boolean
    >(ConfirmDialog, {
      width: '460px',
      data: {
        title: 'Delete project',
        message:
          `Are you sure you want to delete "${project.name}"? ` +
          'All its statuses and tasks will be permanently deleted.',
        confirmText: 'Delete project'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) {
        return;
      }

      this.projectService.delete(project.id).subscribe({
        next: () => {
          this.loadProjects();

          this.showNotification(
            'Project deleted successfully.'
          );
        },
        error: (error: HttpErrorResponse) => {
          this.showNotification(
            error.error?.detail ??
            error.error?.message ??
            'Failed to delete project.'
          );
        }
      });
    });
  }

  private showNotification(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom'
    });
  }
}
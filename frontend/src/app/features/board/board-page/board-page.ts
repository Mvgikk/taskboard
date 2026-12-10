import {
  Component,
  inject,
  OnInit,
  signal,
  computed,
  DestroyRef
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule }
  from '@angular/material/progress-spinner';

import {
  Subject,
  combineLatest,
  switchMap,
  startWith,
  catchError,
  EMPTY
} from 'rxjs';

import { takeUntilDestroyed }
  from '@angular/core/rxjs-interop';

import { BoardService }
  from '../../../core/services/board.service';

import { KanbanBoard }
  from '../../../core/models/board.model';

import { BoardColumn } from '../board-column/board-column';

import { HttpErrorResponse } from '@angular/common/http';

import {
  MatDialog,
  MatDialogModule
} from '@angular/material/dialog';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import { TaskService }
  from '../../../core/services/task.service';

import { TaskItem }
  from '../../../core/models/task.model';

import {
  TaskDialog,
  TaskDialogData
} from '../task-dialog/task-dialog';

import {
  ConfirmDialog,
  ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog';

import {
  BoardColumn as BoardColumnModel
} from '../../../core/models/board.model';

import {
  BoardStatus
} from '../../../core/models/board-status.model';

import {
  BoardStatusService
} from '../../../core/services/board-status.service';

import {
  StatusDialog,
  StatusDialogData
} from '../status-dialog/status-dialog';

@Component({
  selector: 'app-board-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    BoardColumn,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './board-page.html',
  styleUrl: './board-page.scss'
})
export class BoardPage implements OnInit {

  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly taskService = inject(TaskService);
  private readonly statusService = inject(BoardStatusService);

  private readonly route = inject(ActivatedRoute);
  private readonly boardService = inject(BoardService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly refresh$ = new Subject<void>();

  readonly projectId = signal<number>(0);

  readonly board = signal<KanbanBoard | null>(null);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly totalTasks = computed(() =>
    this.board()?.columns.reduce(
      (total, column) => total + column.tasks.length,
      0
    ) ?? 0
  );

  ngOnInit(): void {

    combineLatest([
      this.route.paramMap,
      this.refresh$.pipe(startWith(undefined))
    ])
      .pipe(
        switchMap(([params]) => {

          const projectId = Number(params.get('projectId'));

          this.projectId.set(projectId);
          this.board.set(null);
          this.error.set(null);
          this.loading.set(true);

          if (!Number.isInteger(projectId) || projectId <= 0) {
            this.error.set('Invalid project ID.');
            this.loading.set(false);

            return EMPTY;
          }

          return this.boardService.getBoard(projectId)
            .pipe(
              catchError(error => {
                this.error.set(
                  error.error?.detail ??
                  'Failed to load board.'
                );

                this.loading.set(false);

                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(board => {
        this.board.set(board);
        this.loading.set(false);
      });
  }

  loadBoard(): void {
    this.refresh$.next();
  }

  openCreateTaskDialog(statusId?: number): void {
    this.openTaskDialog(undefined, statusId);
  }

  openEditTaskDialog(task: TaskItem): void {
    this.openTaskDialog(task);
  }

  private openTaskDialog(
    task?: TaskItem,
    statusId?: number
  ): void {

    const board = this.board();

    if (!board) {
      return;
    }

    const dialogRef = this.dialog.open<
      TaskDialog,
      TaskDialogData,
      TaskItem
    >(TaskDialog, {
      width: '560px',
      maxWidth: '95vw',

      data: {
        projectId: board.project.id,
        columns: board.columns,
        defaultStatusId: statusId,
        task: task
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(result => {

        if (!result) {
          return;
        }

        if (this.projectId() === board.project.id) {
          this.loadBoard();
        }

        this.showNotification(
          task
            ? 'Task updated successfully.'
            : 'Task created successfully.'
        );
      });
  }

  deleteTask(task: TaskItem): void {

    const board = this.board();

    if (!board) {
      return;
    }

    const projectId = board.project.id;

    const dialogRef = this.dialog.open<
      ConfirmDialog,
      ConfirmDialogData,
      boolean
    >(ConfirmDialog, {
      width: '460px',
      data: {
        title: 'Delete task',
        message:
          `Are you sure you want to delete "${task.title}"? ` +
          'This action cannot be undone.',
        confirmText: 'Delete task'
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(confirmed => {

        if (!confirmed) {
          return;
        }

        this.taskService.delete(projectId, task.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {

              if (this.projectId() === projectId) {
                this.loadBoard();
              }

              this.showNotification(
                'Task deleted successfully.'
              );
            },

            error: (error: HttpErrorResponse) => {
              this.showNotification(
                error.error?.detail ??
                error.error?.message ??
                'Failed to delete task.'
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

  openCreateStatusDialog(): void {
    this.openStatusDialog();
  }

  openEditStatusDialog(status: BoardColumnModel): void {
    this.openStatusDialog(status);
  }

  private openStatusDialog(status?: BoardColumnModel): void {

    const board = this.board();

    if (!board) {
      return;
    }

    const dialogRef = this.dialog.open<
      StatusDialog,
      StatusDialogData,
      BoardStatus
    >(StatusDialog, {
      width: '480px',
      maxWidth: '95vw',
      data: {
        projectId: board.project.id,
        status: status
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(result => {

        if (!result) {
          return;
        }

        if (this.projectId() === board.project.id) {
          this.loadBoard();
        }

        this.showNotification(
          status
            ? 'Status updated successfully.'
            : 'Status created successfully.'
        );
      });
  }

  deleteStatus(status: BoardColumnModel): void {

    const board = this.board();

    if (!board) {
      return;
    }

    if (status.tasks.length > 0) {
      this.showNotification(
        'Move all tasks to another status before deleting this status.'
      );

      return;
    }

    if (board.columns.length <= 1) {
      this.showNotification(
        'A project must have at least one status.'
      );

      return;
    }

    const projectId = board.project.id;

    const dialogRef = this.dialog.open<
      ConfirmDialog,
      ConfirmDialogData,
      boolean
    >(ConfirmDialog, {
      width: '460px',
      data: {
        title: 'Delete status',
        message:
          `Are you sure you want to delete "${status.name}"? ` +
          'This action cannot be undone.',
        confirmText: 'Delete status'
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(confirmed => {

        if (!confirmed) {
          return;
        }

        this.statusService.delete(projectId, status.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {

              if (this.projectId() === projectId) {
                this.loadBoard();
              }

              this.showNotification(
                'Status deleted successfully.'
              );
            },

            error: (error: HttpErrorResponse) => {
              this.showNotification(
                error.error?.detail ??
                error.error?.message ??
                'Failed to delete status.'
              );
            }
          });
      });
  }
}
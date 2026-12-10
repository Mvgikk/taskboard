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

@Component({
  selector: 'app-board-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    BoardColumn
  ],
  templateUrl: './board-page.html',
  styleUrl: './board-page.scss'
})
export class BoardPage implements OnInit {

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
}
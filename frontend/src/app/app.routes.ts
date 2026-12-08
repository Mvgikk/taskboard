import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'projects',
    pathMatch: 'full'
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/projects/project-list/project-list')
        .then(m => m.ProjectList)
  },
  {
    path: 'projects/:projectId/board',
    loadComponent: () =>
      import('./features/board/board-page/board-page')
        .then(m => m.BoardPage)
  },
  {
    path: '**',
    redirectTo: 'projects'
  }
];
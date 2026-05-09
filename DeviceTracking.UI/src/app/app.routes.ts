import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'devices',
    pathMatch: 'full'
  },
  {
    path: 'devices',
    loadComponent: () =>
      import('./features/device-list/device-list.component').then(m => m.DeviceListComponent)
  },
  {
    path: 'devices/:id',
    loadComponent: () =>
      import('./features/device-detail/device-detail.component').then(m => m.DeviceDetailComponent)
  }
];
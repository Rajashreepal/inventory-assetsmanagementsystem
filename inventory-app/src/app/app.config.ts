import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './interceptors/auth.interceptor';

import { authGuard, guestGuard, roleGuard } from './guards/auth.guard';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { InventoryComponent } from './components/inventory/inventory.component';
import { InventoryFormComponent } from './components/inventory-form/inventory-form.component';
import { AlertsComponent } from './components/alerts/alerts.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter([
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
      { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [authGuard]
      },
      {
        path: 'inventory',
        component: InventoryComponent,
        canActivate: [authGuard]
      },
      {
        path: 'inventory/add',
        component: InventoryFormComponent,
        canActivate: [authGuard, roleGuard(['admin', 'manager'])]
      },
      {
        path: 'inventory/edit/:id',
        component: InventoryFormComponent,
        canActivate: [authGuard, roleGuard(['admin', 'manager'])]
      },
      {
        path: 'alerts',
        component: AlertsComponent,
        canActivate: [authGuard]
      },
      { path: '**', redirectTo: 'dashboard' }
    ])
  ]
};

import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { InventoryService } from '../../services/inventory.service';
import { AuthUser } from '../../models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="sidebar">
      <!-- Brand -->
      <div class="sidebar-brand">
        <div class="logo-icon">IT</div>
        <div class="logo-text">Inven<span>Track</span></div>
      </div>

      <!-- User Info -->
      <div class="sidebar-user" *ngIf="user">
        <div class="user-avatar">{{getInitials(user.name)}}</div>
        <div class="user-info">
          <div class="user-name">{{user.name}}</div>
          <div class="user-role">{{user.role}}</div>
        </div>
      </div>

      <!-- Navigation -->
      <div class="sidebar-nav">
        <div class="nav-section-label">Main</div>

        <a routerLink="/dashboard" routerLinkActive="active">
          <i class="bi bi-speedometer2"></i> Dashboard
        </a>

        <a routerLink="/inventory" routerLinkActive="active">
          <i class="bi bi-boxes"></i> Inventory
        </a>

        <a routerLink="/alerts" routerLinkActive="active">
          <i class="bi bi-bell"></i> Alerts
          <span class="sidebar-badge" *ngIf="(alertCount$ | async) as count">{{count}}</span>
        </a>

        <ng-container *ngIf="user?.role === 'admin' || user?.role === 'manager'">
          <div class="nav-section-label mt-3">Management</div>
          <a routerLink="/inventory/add" routerLinkActive="active">
            <i class="bi bi-plus-circle"></i> Add Item
          </a>
        </ng-container>

        <ng-container *ngIf="user?.role === 'admin'">
          <div class="nav-section-label mt-3">System</div>
          <a href="#" (click)="$event.preventDefault()">
            <i class="bi bi-people"></i> Users
            <span class="sidebar-badge" style="background:var(--info);">{{ userCount }}</span>
          </a>
        </ng-container>
      </div>

      <!-- Footer / Logout -->
      <div class="sidebar-footer">
        <div class="mb-2 text-center" style="font-size:0.7rem; color:rgba(255,255,255,0.25);">
          InvenTrack v1.0.0
        </div>
        <button class="btn-logout" (click)="logout()">
          <i class="bi bi-box-arrow-left"></i> Sign Out
        </button>
      </div>
    </nav>
  `
})
export class NavbarComponent implements OnInit {
  user: AuthUser | null = null;
  alertCount$!: Observable<number>;
  userCount = 3; // Default seeded users

  constructor(
    private auth: AuthService,
    private inventory: InventoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => this.user = u);
    this.alertCount$ = this.inventory.getUnacknowledgedCount();
    // User count removed - not available in API version
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

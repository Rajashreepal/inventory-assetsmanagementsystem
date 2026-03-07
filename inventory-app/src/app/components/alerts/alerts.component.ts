import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { InventoryService } from '../../services/inventory.service';
import { ThemeService } from '../../services/theme.service';
import { Alert } from '../../models/inventory.model';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  template: `
    <div class="app-layout">
      <app-navbar></app-navbar>

      <div class="main-content">
        <div class="topbar">
          <div>
            <div class="topbar-title">Stock Alerts</div>
            <div class="text-muted-sm">{{activeAlerts.length}} active · {{acknowledgedAlerts.length}} acknowledged</div>
          </div>
          <div class="topbar-actions">
            <!-- Theme Toggle Button -->
            <button 
              class="btn btn-sm btn-outline-secondary me-2" 
              (click)="toggleTheme()"
              type="button"
              style="padding: 0.4rem 0.75rem;">
              <i class="bi" [class.bi-moon-stars-fill]="!isDarkMode" [class.bi-sun-fill]="isDarkMode"></i>
              {{ isDarkMode ? 'Light' : 'Dark' }} Mode
            </button>
            <button class="btn btn-sm btn-outline-secondary" (click)="acknowledgeAll()" [disabled]="activeAlerts.length === 0">
              <i class="bi bi-check-all me-1"></i> Acknowledge All
            </button>
          </div>
        </div>

        <div class="page-content">
          <!-- Summary cards -->
          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <div class="stat-card">
                <div class="stat-icon" style="background:#fdeaea;">
                  <i class="bi bi-x-octagon-fill" style="color:var(--danger);"></i>
                </div>
                <div class="stat-value">{{outOfStock.length}}</div>
                <div class="stat-label">Out of Stock</div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="stat-card">
                <div class="stat-icon" style="background:#fef3e2;">
                  <i class="bi bi-exclamation-triangle-fill" style="color:var(--warning);"></i>
                </div>
                <div class="stat-value">{{lowStock.length}}</div>
                <div class="stat-label">Low Stock</div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="stat-card">
                <div class="stat-icon" style="background:#e8f8f0;">
                  <i class="bi bi-check-circle-fill" style="color:var(--success);"></i>
                </div>
                <div class="stat-value">{{acknowledgedAlerts.length}}</div>
                <div class="stat-label">Acknowledged</div>
              </div>
            </div>
          </div>

          <!-- Active Alerts -->
          <div class="table-card mb-4" *ngIf="activeAlerts.length > 0">
            <div class="table-header">
              <h5><i class="bi bi-bell-fill me-2" style="color:var(--danger);"></i>Active Alerts</h5>
            </div>
            <div class="p-3 d-flex flex-column gap-3">
              <div *ngFor="let alert of activeAlerts"
                class="d-flex align-items-center gap-3 p-3 rounded fade-in-up"
                [style.background]="alert.type === 'out_of_stock' ? '#fff5f5' : '#fffbf0'"
                [style.border]="alert.type === 'out_of_stock' ? '1px solid #fcc' : '1px solid #fde8a0'"
                [style.border-left]="alert.type === 'out_of_stock' ? '4px solid var(--danger)' : '4px solid var(--warning)'">
                <div class="flex-shrink-0">
                  <i class="bi fs-4"
                    [class.bi-x-octagon-fill]="alert.type === 'out_of_stock'"
                    [class.bi-exclamation-triangle-fill]="alert.type === 'low_stock'"
                    [style.color]="alert.type === 'out_of_stock' ? 'var(--danger)' : 'var(--warning)'"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="fw-600">{{alert.itemName}}</div>
                  <div class="text-muted-sm">
                    SKU: {{alert.sku}} ·
                    <span [style.color]="alert.type === 'out_of_stock' ? 'var(--danger)' : 'var(--warning)'">
                      {{alert.type === 'out_of_stock' ? 'OUT OF STOCK' : 'LOW STOCK'}}
                    </span>
                    · {{alert.currentQty}} remaining (threshold: {{alert.threshold}})
                  </div>
                  <div class="text-muted-sm mt-1">Detected: {{alert.createdAt | date:'medium'}}</div>
                </div>
                <div class="d-flex gap-2">
                  <a [routerLink]="['/inventory']" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-box-seam"></i>
                  </a>
                  <button class="btn btn-sm btn-outline-secondary" (click)="acknowledge(alert.id)">
                    <i class="bi bi-check"></i> Ack
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- All Clear -->
          <div *ngIf="activeAlerts.length === 0" class="table-card">
            <div class="empty-state py-5">
              <i class="bi bi-shield-check" style="font-size:3.5rem; opacity:0.5; color:var(--success);"></i>
              <div class="mt-2 fw-600" style="color:var(--success);">All Clear!</div>
              <div class="text-muted-sm mt-1">No active stock alerts at this time.</div>
            </div>
          </div>

          <!-- Acknowledged -->
          <div class="table-card mt-4" *ngIf="acknowledgedAlerts.length > 0">
            <div class="table-header">
              <h5><i class="bi bi-check-all me-2" style="color:var(--success);"></i>Acknowledged</h5>
            </div>
            <div class="table-responsive">
              <table class="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Type</th>
                    <th>Qty at Alert</th>
                    <th>Detected</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let alert of acknowledgedAlerts" style="opacity:0.65;">
                    <td><span class="fw-600">{{alert.itemName}}</span> <small class="text-muted">{{alert.sku}}</small></td>
                    <td>
                      <span class="stock-badge"
                        [class.out-stock]="alert.type === 'out_of_stock'"
                        [class.low-stock]="alert.type === 'low_stock'">
                        {{alert.type === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}}
                      </span>
                    </td>
                    <td>{{alert.currentQty}}</td>
                    <td class="text-muted-sm">{{alert.createdAt | date:'shortDate'}}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AlertsComponent implements OnInit {
  allAlerts: Alert[] = [];
  isDarkMode = false;

  get activeAlerts() { return this.allAlerts.filter(a => !a.acknowledged); }
  get acknowledgedAlerts() { return this.allAlerts.filter(a => a.acknowledged); }
  get outOfStock() { return this.activeAlerts.filter(a => a.type === 'out_of_stock'); }
  get lowStock() { return this.activeAlerts.filter(a => a.type === 'low_stock'); }

  constructor(
    private inventory: InventoryService,
    private theme: ThemeService
  ) {}

  ngOnInit(): void {
    this.inventory.alerts$.subscribe(alerts => {
      this.allAlerts = alerts.sort((a, b) => +a.acknowledged - +b.acknowledged);
    });
    this.theme.darkMode$.subscribe(isDark => this.isDarkMode = isDark);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  acknowledge(id: string): void {
    this.inventory.acknowledgeAlert(id).subscribe({
      next: () => console.log('Alert acknowledged'),
      error: (err) => {
        console.error('Acknowledge error:', err);
        alert('Failed to acknowledge alert. Please try again.');
      }
    });
  }

  acknowledgeAll(): void {
    this.inventory.acknowledgeAll().subscribe({
      next: () => console.log('All alerts acknowledged'),
      error: (err) => {
        console.error('Acknowledge all error:', err);
        alert('Failed to acknowledge alerts. Please try again.');
      }
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { InventoryService } from '../../services/inventory.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  template: `
    <div class="app-layout">
      <app-navbar></app-navbar>

      <div class="main-content">
        <!-- Topbar -->
        <div class="topbar">
          <div>
            <div class="topbar-title">Dashboard</div>
            <div class="text-muted-sm">Welcome back, {{user?.name}}!</div>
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
            <span class="badge" style="background:var(--body-bg); color:var(--text-muted); border:1px solid var(--border); font-weight:500; padding:0.4rem 0.75rem;">
              <i class="bi bi-calendar3 me-1"></i>{{today | date:'mediumDate'}}
            </span>
            <a routerLink="/inventory/add" *ngIf="canManage" class="btn-primary-custom btn">
              <i class="bi bi-plus-lg"></i> Add Item
            </a>
          </div>
        </div>

        <div class="page-content">
          <!-- Alert Banner -->
          <div *ngIf="stats.outOfStockCount > 0 || stats.lowStockCount > 0" class="alert-banner mb-4 fade-in-up">
            <i class="bi bi-exclamation-triangle-fill"></i>
            <div>
              <strong>Stock Alerts Active</strong>
              <div style="font-size:0.85rem; color:var(--text-muted); margin-top:2px;">
                <span *ngIf="stats.outOfStockCount > 0" class="me-3">
                  <span class="fw-600" style="color:var(--danger);">{{stats.outOfStockCount}}</span> item(s) out of stock
                </span>
                <span *ngIf="stats.lowStockCount > 0">
                  <span class="fw-600" style="color:var(--warning);">{{stats.lowStockCount}}</span> item(s) running low
                </span>
                &nbsp;—&nbsp;<a routerLink="/alerts" style="color:var(--primary);">View alerts →</a>
              </div>
            </div>
          </div>

          <!-- Stat Cards -->
          <div class="row g-3 mb-4">
            <div class="col-md-3 col-sm-6 fade-in-up">
              <div class="stat-card">
                <div class="stat-icon" style="background:#eef4fb;">
                  <i class="bi bi-boxes" style="color:var(--primary);"></i>
                </div>
                <div class="stat-value">{{stats.totalItems}}</div>
                <div class="stat-label">Total Items</div>
                <div class="stat-change" style="color:var(--info);">
                  <i class="bi bi-arrow-right"></i> All categories
                </div>
              </div>
            </div>

            <div class="col-md-3 col-sm-6 fade-in-up delay-1">
              <div class="stat-card">
                <div class="stat-icon" style="background:#e8f8f0;">
                  <i class="bi bi-currency-dollar" style="color:var(--success);"></i>
                </div>
                <div class="stat-value">{{stats.totalValue | currency:'USD':'symbol':'1.0-0'}}</div>
                <div class="stat-label">Total Value</div>
                <div class="stat-change" style="color:var(--success);">
                  <i class="bi bi-graph-up-arrow"></i> Stock valuation
                </div>
              </div>
            </div>

            <div class="col-md-3 col-sm-6 fade-in-up delay-2">
              <div class="stat-card">
                <div class="stat-icon" style="background:#fef3e2;">
                  <i class="bi bi-exclamation-triangle" style="color:var(--warning);"></i>
                </div>
                <div class="stat-value">{{stats.lowStockCount}}</div>
                <div class="stat-label">Low Stock</div>
                <div class="stat-change" style="color:var(--warning);">
                  <i class="bi bi-arrow-down-circle"></i> Needs reorder
                </div>
              </div>
            </div>

            <div class="col-md-3 col-sm-6 fade-in-up delay-3">
              <div class="stat-card">
                <div class="stat-icon" style="background:#fdeaea;">
                  <i class="bi bi-x-octagon" style="color:var(--danger);"></i>
                </div>
                <div class="stat-value">{{stats.outOfStockCount}}</div>
                <div class="stat-label">Out of Stock</div>
                <div class="stat-change" style="color:var(--danger);">
                  <i class="bi bi-arrow-up-circle"></i> Urgent attention
                </div>
              </div>
            </div>
          </div>

          <div class="row g-3">
            <!-- Recent Transactions -->
            <div class="col-lg-8 fade-in-up delay-2">
              <div class="table-card">
                <div class="table-header">
                  <h5><i class="bi bi-clock-history me-2" style="color:var(--primary);"></i>Recent Transactions</h5>
                  <a routerLink="/inventory" class="btn btn-sm btn-outline-secondary">View All</a>
                </div>
                <div class="table-responsive">
                  <table class="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Type</th>
                        <th>Qty</th>
                        <th>By</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let t of stats.recentTransactions">
                        <td>
                          <div class="fw-600" style="font-size:0.85rem;">{{t.itemName}}</div>
                        </td>
                        <td>
                          <span class="stock-badge" [class.in-stock]="t.type === 'stock_in'" [class.out-stock]="t.type === 'stock_out'">
                            <i class="bi" [class.bi-arrow-down-circle-fill]="t.type === 'stock_in'" [class.bi-arrow-up-circle-fill]="t.type === 'stock_out'"></i>
                            {{t.type === 'stock_in' ? 'Stock In' : 'Stock Out'}}
                          </span>
                        </td>
                        <td class="fw-600">{{t.quantity}}</td>
                        <td class="text-muted-sm">{{t.performedBy}}</td>
                        <td class="text-muted-sm">{{t.timestamp | date:'shortTime'}}</td>
                      </tr>
                      <tr *ngIf="stats.recentTransactions.length === 0">
                        <td colspan="5" class="empty-state">
                          <i class="bi bi-inbox"></i>
                          No transactions yet
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Category Breakdown -->
            <div class="col-lg-4 fade-in-up delay-3">
              <div class="table-card">
                <div class="table-header">
                  <h5><i class="bi bi-pie-chart me-2" style="color:var(--primary);"></i>By Category</h5>
                </div>
                <div class="p-3">
                  <div *ngFor="let cat of categoryEntries" class="mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span style="font-size:0.85rem; font-weight:600;">{{cat.key}}</span>
                      <span class="badge rounded-pill" style="background:var(--body-bg); color:var(--text-primary); border:1px solid var(--border);">
                        {{cat.value}}
                      </span>
                    </div>
                    <div class="progress" style="height:6px; border-radius:3px;">
                      <div class="progress-bar" role="progressbar"
                        [style.width.%]="(cat.value / stats.totalItems) * 100"
                        style="background:linear-gradient(to right, var(--primary), var(--primary-light));">
                      </div>
                    </div>
                  </div>
                  <div *ngIf="categoryEntries.length === 0" class="empty-state py-3">
                    <i class="bi bi-pie-chart" style="font-size:1.5rem;"></i>
                    <small>No data</small>
                  </div>
                </div>
              </div>

              <!-- Top Low Stock Items -->
              <div class="table-card mt-3">
                <div class="table-header">
                  <h5><i class="bi bi-exclamation-circle me-2" style="color:var(--warning);"></i>Needs Attention</h5>
                </div>
                <div class="p-3">
                  <div *ngFor="let item of criticalItems" class="d-flex align-items-center justify-content-between mb-2 p-2 rounded"
                    style="background:var(--body-bg);">
                    <div>
                      <div style="font-size:0.85rem; font-weight:600;">{{item.name}}</div>
                      <div style="font-size:0.75rem; color:var(--text-muted);">{{item.sku}}</div>
                    </div>
                    <span class="stock-badge" [class.out-stock]="item.quantity === 0" [class.low-stock]="item.quantity > 0">
                      {{item.quantity}} left
                    </span>
                  </div>
                  <div *ngIf="criticalItems.length === 0" style="font-size:0.85rem; color:var(--text-muted); text-align:center; padding:1rem 0;">
                    <i class="bi bi-check-circle text-success me-1"></i> All items stocked
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  stats: any = { totalItems: 0, totalValue: 0, lowStockCount: 0, outOfStockCount: 0, recentTransactions: [], categoryBreakdown: {}, items: [] };
  today = new Date();
  user: any = null;
  canManage = false;
  isDarkMode = false;

  get categoryEntries(): { key: string; value: number }[] {
    return Object.entries(this.stats.categoryBreakdown).map(([key, value]) => ({ key, value: value as number }));
  }

  get criticalItems() {
    return this.stats.items
      .filter((i: any) => i.quantity <= i.lowStockThreshold)
      .sort((a: any, b: any) => a.quantity - b.quantity)
      .slice(0, 5);
  }

  constructor(
    private inventory: InventoryService, 
    private auth: AuthService,
    private theme: ThemeService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => {
      this.user = u;
      this.canManage = !!u && (u.role === 'admin' || u.role === 'manager');
    });
    this.inventory.items$.subscribe(() => {
      this.stats = this.inventory.getDashboardStats();
    });
    this.stats = this.inventory.getDashboardStats();
    this.theme.darkMode$.subscribe(isDark => this.isDarkMode = isDark);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }
}

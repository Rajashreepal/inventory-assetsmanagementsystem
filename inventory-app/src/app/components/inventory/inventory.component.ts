import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { InventoryService } from '../../services/inventory.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { InventoryItem } from '../../models/inventory.model';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  template: `
    <div class="app-layout">
      <app-navbar></app-navbar>

      <div class="main-content">
        <!-- Topbar -->
        <div class="topbar">
          <div>
            <div class="topbar-title">Inventory</div>
            <div class="text-muted-sm">{{filteredItems.length}} of {{items.length}} items</div>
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
            <a routerLink="/inventory/add" *ngIf="canManage" class="btn-primary-custom btn">
              <i class="bi bi-plus-lg"></i> Add Item
            </a>
          </div>
        </div>

        <div class="page-content">
          <!-- Filters -->
          <div class="table-card mb-3">
            <div class="p-3">
              <div class="row g-2 align-items-end">
                <div class="col-md-4">
                  <label class="form-label mb-1">Search</label>
                  <div class="input-group input-group-sm">
                    <span class="input-group-text"><i class="bi bi-search"></i></span>
                    <input type="text" class="form-control" [(ngModel)]="searchTerm"
                      (ngModelChange)="applyFilters()" placeholder="Name, SKU, supplier..." />
                  </div>
                </div>
                <div class="col-md-3">
                  <label class="form-label mb-1">Category</label>
                  <select class="form-select form-select-sm" [(ngModel)]="categoryFilter" (ngModelChange)="applyFilters()">
                    <option value="">All Categories</option>
                    <option *ngFor="let cat of categories" [value]="cat">{{cat}}</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label mb-1">Stock Status</label>
                  <select class="form-select form-select-sm" [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()">
                    <option value="">All</option>
                    <option value="in">In Stock</option>
                    <option value="low">Low Stock</option>
                    <option value="out">Out of Stock</option>
                  </select>
                </div>
                <div class="col-md-2">
                  <button class="btn btn-sm btn-outline-secondary w-100" (click)="clearFilters()">
                    <i class="bi bi-x-circle me-1"></i> Clear
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Table -->
          <div class="table-card">
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Item / SKU</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Unit Price</th>
                    <th>Value</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of filteredItems" class="fade-in-up">
                    <td>
                      <div class="fw-600">{{item.name}}</div>
                      <div style="font-size:0.75rem; color:var(--text-muted);">{{item.sku}} · {{item.location}}</div>
                    </td>
                    <td>
                      <span class="badge rounded-pill" style="background:var(--body-bg); color:var(--text-primary); border:1px solid var(--border); font-weight:500;">
                        {{item.category}}
                      </span>
                    </td>
                    <td>
                      <div class="fw-600">{{item.quantity}} <span class="text-muted-sm fw-400">{{item.unit}}</span></div>
                      <div style="font-size:0.72rem; color:var(--text-muted);">min: {{item.lowStockThreshold}}</div>
                    </td>
                    <td>{{item.unitPrice | currency}}</td>
                    <td class="fw-600">{{item.quantity * item.unitPrice | currency:'USD':'symbol':'1.0-0'}}</td>
                    <td>
                      <span class="stock-badge"
                        [class.in-stock]="item.quantity > item.lowStockThreshold"
                        [class.low-stock]="item.quantity > 0 && item.quantity <= item.lowStockThreshold"
                        [class.out-stock]="item.quantity === 0">
                        <i class="bi"
                          [class.bi-check-circle-fill]="item.quantity > item.lowStockThreshold"
                          [class.bi-exclamation-triangle-fill]="item.quantity > 0 && item.quantity <= item.lowStockThreshold"
                          [class.bi-x-circle-fill]="item.quantity === 0"></i>
                        {{item.quantity === 0 ? 'Out of Stock' : item.quantity <= item.lowStockThreshold ? 'Low Stock' : 'In Stock'}}
                      </span>
                    </td>
                    <td>
                      <div class="d-flex gap-1 flex-wrap">
                        <button class="btn btn-sm btn-outline-success" title="Stock In/Out"
                          (click)="openStockModal(item)">
                          <i class="bi bi-arrow-left-right"></i>
                        </button>
                        <a *ngIf="canManage" [routerLink]="['/inventory/edit', item.id]"
                          class="btn btn-sm btn-outline-primary" title="Edit">
                          <i class="bi bi-pencil"></i>
                        </a>
                        <button *ngIf="isAdmin" class="btn btn-sm btn-outline-danger" title="Delete"
                          (click)="confirmDelete(item)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr *ngIf="filteredItems.length === 0">
                    <td colspan="7">
                      <div class="empty-state">
                        <i class="bi bi-box-seam"></i>
                        No items found. {{searchTerm || categoryFilter || statusFilter ? 'Try different filters.' : 'Add your first item.'}}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Stock In/Out Modal -->
    <div class="modal fade" id="stockModal" tabindex="-1" *ngIf="selectedItem">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content" style="border-radius:var(--radius); border:none; box-shadow:var(--shadow-lg);">
          <div class="modal-header" style="border-bottom:1px solid var(--border);">
            <h5 class="modal-title fw-700">
              <i class="bi bi-arrow-left-right me-2" style="color:var(--primary);"></i>Stock Operation
            </h5>
            <button type="button" class="btn-close" (click)="closeModal()"></button>
          </div>
          <div class="modal-body p-4" *ngIf="selectedItem">
            <!-- Item Info -->
            <div class="p-3 rounded mb-3" style="background:var(--body-bg);">
              <div class="fw-600">{{selectedItem.name}}</div>
              <div class="text-muted-sm">SKU: {{selectedItem.sku}} · Current: <strong>{{selectedItem.quantity}} {{selectedItem.unit}}</strong></div>
            </div>

            <!-- Operation Selector -->
            <div class="d-flex gap-3 mb-4">
              <button class="stock-op-btn stock-in" [class.selected]="stockOp === 'stock_in'"
                (click)="stockOp = 'stock_in'">
                <i class="bi bi-arrow-down-circle-fill"></i>
                <span>Stock In</span>
                <small style="font-size:0.72rem; color:var(--text-muted);">Add inventory</small>
              </button>
              <button class="stock-op-btn stock-out" [class.selected]="stockOp === 'stock_out'"
                (click)="stockOp = 'stock_out'">
                <i class="bi bi-arrow-up-circle-fill"></i>
                <span>Stock Out</span>
                <small style="font-size:0.72rem; color:var(--text-muted);">Remove inventory</small>
              </button>
            </div>

            <div class="mb-3">
              <label class="form-label">Quantity</label>
              <input type="number" class="form-control" [(ngModel)]="stockQty" min="1" placeholder="Enter quantity" />
            </div>

            <div class="mb-3">
              <label class="form-label">Reason / Notes</label>
              <input type="text" class="form-control" [(ngModel)]="stockReason" placeholder="e.g. Purchase order #123, Sales order..." />
            </div>

            <div *ngIf="stockError" class="alert alert-danger py-2 px-3 mb-0" style="font-size:0.85rem;">
              <i class="bi bi-exclamation-triangle me-1"></i> {{stockError}}
            </div>
            <div *ngIf="stockSuccess" class="alert alert-success py-2 px-3 mb-0" style="font-size:0.85rem;">
              <i class="bi bi-check-circle me-1"></i> {{stockSuccess}}
            </div>
          </div>
          <div class="modal-footer" style="border-top:1px solid var(--border);">
            <button class="btn btn-outline-secondary" (click)="closeModal()">Cancel</button>
            <button class="btn-success-custom btn" (click)="submitStock()" [disabled]="!stockQty || stockQty <= 0">
              <i class="bi bi-check-lg"></i> Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showModal" (click)="closeModal()"></div>
  `
})
export class InventoryComponent implements OnInit {
  items: InventoryItem[] = [];
  filteredItems: InventoryItem[] = [];
  searchTerm = '';
  categoryFilter = '';
  statusFilter = '';
  canManage = false;
  isAdmin = false;
  isDarkMode = false;

  // Modal state
  selectedItem: InventoryItem | null = null;
  showModal = false;
  stockOp: 'stock_in' | 'stock_out' = 'stock_in';
  stockQty = 0;
  stockReason = '';
  stockError = '';
  stockSuccess = '';

  categories = ['Electronics', 'Office Supplies', 'Furniture', 'Raw Materials', 'Finished Goods', 'Consumables', 'Other'];

  constructor(
    private inventory: InventoryService, 
    private auth: AuthService,
    private theme: ThemeService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => {
      this.canManage = !!u && (u.role === 'admin' || u.role === 'manager');
      this.isAdmin = u?.role === 'admin';
    });
    this.inventory.items$.subscribe(items => {
      this.items = items;
      this.applyFilters();
    });
    this.theme.darkMode$.subscribe(isDark => this.isDarkMode = isDark);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  applyFilters(): void {
    this.filteredItems = this.items.filter(item => {
      const matchSearch = !this.searchTerm ||
        item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.sku.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.supplier.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchCategory = !this.categoryFilter || item.category === this.categoryFilter;
      const matchStatus = !this.statusFilter ||
        (this.statusFilter === 'out' && item.quantity === 0) ||
        (this.statusFilter === 'low' && item.quantity > 0 && item.quantity <= item.lowStockThreshold) ||
        (this.statusFilter === 'in' && item.quantity > item.lowStockThreshold);
      return matchSearch && matchCategory && matchStatus;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = '';
    this.statusFilter = '';
    this.applyFilters();
  }

  openStockModal(item: InventoryItem): void {
    this.selectedItem = item;
    this.stockOp = 'stock_in';
    this.stockQty = 0;
    this.stockReason = '';
    this.stockError = '';
    this.stockSuccess = '';
    this.showModal = true;
    // Bootstrap modal
    const el = document.getElementById('stockModal');
    if (el) { el.classList.add('show'); el.style.display = 'block'; }
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedItem = null;
    const el = document.getElementById('stockModal');
    if (el) { el.classList.remove('show'); el.style.display = 'none'; }
  }

  submitStock(): void {
    if (!this.selectedItem) return;
    this.stockError = '';
    this.stockSuccess = '';
    const user = this.auth.currentUser;
    
    this.inventory.updateStock(
      this.selectedItem.id,
      this.stockOp,
      this.stockQty,
      this.stockReason || 'Manual adjustment',
      user?.name || 'Unknown'
    ).subscribe({
      next: (result) => {
        if (result.success) {
          this.stockSuccess = result.message;
          // Refresh selected item
          if (this.selectedItem) {
            this.selectedItem = this.inventory.getItemById(this.selectedItem.id) || null;
          }
          setTimeout(() => this.closeModal(), 1500);
        } else {
          this.stockError = result.message;
        }
      },
      error: (err) => {
        this.stockError = 'Failed to update stock. Please try again.';
        console.error('Stock update error:', err);
      }
    });
  }

  confirmDelete(item: InventoryItem): void {
    if (confirm(`Delete "${item.name}"? This cannot be undone.`)) {
      this.inventory.deleteItem(item.id).subscribe({
        next: () => {
          console.log('Item deleted successfully');
        },
        error: (err) => {
          console.error('Delete error:', err);
          alert('Failed to delete item. Please try again.');
        }
      });
    }
  }
}

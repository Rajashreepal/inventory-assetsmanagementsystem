import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { InventoryService } from '../../services/inventory.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { InventoryItem, ItemCategory } from '../../models/inventory.model';

@Component({
  selector: 'app-inventory-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  template: `
    <div class="app-layout">
      <app-navbar></app-navbar>

      <div class="main-content">
        <div class="topbar">
          <div>
            <div class="topbar-title">{{isEdit ? 'Edit Item' : 'Add New Item'}}</div>
            <div class="text-muted-sm">{{isEdit ? 'Update inventory item details' : 'Add a new item to inventory'}}</div>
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
            <a routerLink="/inventory" class="btn btn-outline-secondary btn-sm">
              <i class="bi bi-arrow-left me-1"></i> Back
            </a>
          </div>
        </div>

        <div class="page-content">
          <div *ngIf="error" class="alert alert-danger mb-3"><i class="bi bi-exclamation-triangle me-2"></i>{{error}}</div>
          <div *ngIf="success" class="alert alert-success mb-3"><i class="bi bi-check-circle me-2"></i>{{success}}</div>

          <form (ngSubmit)="onSubmit()" #itemForm="ngForm">
            <div class="row g-3">
              <!-- Basic Info -->
              <div class="col-lg-8">
                <div class="form-card mb-3">
                  <h6 class="section-title mb-3"><i class="bi bi-info-circle me-2" style="color:var(--primary);"></i>Basic Information</h6>
                  <div class="row g-3">
                    <div class="col-md-8">
                      <label class="form-label">Item Name *</label>
                      <input type="text" class="form-control" [(ngModel)]="form.name" name="name" required placeholder="e.g. Laptop Dell XPS 15" />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label">SKU *</label>
                      <input type="text" class="form-control" [(ngModel)]="form.sku" name="sku" required placeholder="e.g. ELEC-001" />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Category *</label>
                      <select class="form-select" [(ngModel)]="form.category" name="category" required>
                        <option value="">Select category</option>
                        <option *ngFor="let cat of categories" [value]="cat">{{cat}}</option>
                      </select>
                    </div>
                    <div class="col-md-3">
                      <label class="form-label">Unit *</label>
                      <select class="form-select" [(ngModel)]="form.unit" name="unit" required>
                        <option value="pcs">Pieces (pcs)</option>
                        <option value="kg">Kilograms (kg)</option>
                        <option value="ltr">Litres (ltr)</option>
                        <option value="box">Box</option>
                        <option value="ream">Ream</option>
                        <option value="set">Set</option>
                        <option value="roll">Roll</option>
                      </select>
                    </div>
                    <div class="col-md-3">
                      <label class="form-label">Unit Price (USD) *</label>
                      <div class="input-group">
                        <span class="input-group-text">$</span>
                        <input type="number" class="form-control" [(ngModel)]="form.unitPrice" name="unitPrice" required min="0" step="0.01" placeholder="0.00" />
                      </div>
                    </div>
                    <div class="col-12">
                      <label class="form-label">Description</label>
                      <textarea class="form-control" [(ngModel)]="form.description" name="description" rows="2" placeholder="Optional description..."></textarea>
                    </div>
                  </div>
                </div>

                <!-- Stock Details -->
                <div class="form-card">
                  <h6 class="section-title mb-3"><i class="bi bi-boxes me-2" style="color:var(--primary);"></i>Stock Details</h6>
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label">Initial Quantity *</label>
                      <input type="number" class="form-control" [(ngModel)]="form.quantity" name="quantity" required min="0" [disabled]="isEdit" />
                      <div class="form-text" *ngIf="isEdit">Use Stock In/Out to change quantity.</div>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Low Stock Threshold *</label>
                      <input type="number" class="form-control" [(ngModel)]="form.lowStockThreshold" name="lowStockThreshold" required min="0" />
                      <div class="form-text">Alert triggers when quantity falls to or below this.</div>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Supplier</label>
                      <input type="text" class="form-control" [(ngModel)]="form.supplier" name="supplier" placeholder="Supplier name" />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Storage Location</label>
                      <input type="text" class="form-control" [(ngModel)]="form.location" name="location" placeholder="e.g. Warehouse A, Shelf B2" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Preview -->
              <div class="col-lg-4">
                <div class="form-card">
                  <h6 class="section-title mb-3"><i class="bi bi-eye me-2" style="color:var(--primary);"></i>Preview</h6>
                  <div class="p-3 rounded" style="background:var(--body-bg); border:1px solid var(--border);">
                    <div class="fw-700 mb-1">{{form.name || 'Item Name'}}</div>
                    <div class="text-muted-sm mb-2">{{form.sku || 'SKU-000'}} · {{form.category || 'Category'}}</div>
                    <div class="divider"></div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted-sm">Quantity</span>
                      <strong>{{form.quantity || 0}} {{form.unit}}</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted-sm">Unit Price</span>
                      <strong>{{form.unitPrice | currency}}</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted-sm">Total Value</span>
                      <strong>{{(form.quantity * form.unitPrice) | currency:'USD':'symbol':'1.0-0'}}</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted-sm">Alert at</span>
                      <strong>{{form.lowStockThreshold || 0}} {{form.unit}}</strong>
                    </div>
                    <div class="divider"></div>
                    <div class="d-flex justify-content-between">
                      <span class="text-muted-sm">Status</span>
                      <span class="stock-badge"
                        [class.in-stock]="form.quantity > form.lowStockThreshold"
                        [class.low-stock]="form.quantity > 0 && form.quantity <= form.lowStockThreshold"
                        [class.out-stock]="form.quantity === 0">
                        {{form.quantity === 0 ? 'Out of Stock' : form.quantity <= form.lowStockThreshold ? 'Low Stock' : 'In Stock'}}
                      </span>
                    </div>
                  </div>

                  <div class="mt-4 d-flex flex-column gap-2">
                    <button type="submit" class="btn-primary-custom btn w-100" [disabled]="saving">
                      <span *ngIf="saving" class="spinner-border spinner-border-sm me-2"></span>
                      <i *ngIf="!saving" class="bi bi-check-lg me-1"></i>
                      {{saving ? 'Saving...' : (isEdit ? 'Update Item' : 'Add Item')}}
                    </button>
                    <a routerLink="/inventory" class="btn btn-outline-secondary w-100">Cancel</a>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class InventoryFormComponent implements OnInit {
  isEdit = false;
  editId = '';
  saving = false;
  error = '';
  success = '';
  isDarkMode = false;

  form = {
    name: '', sku: '', category: '' as any,
    quantity: 0, unit: 'pcs', unitPrice: 0,
    lowStockThreshold: 5, supplier: '', location: '', description: ''
  };

  categories = ['Electronics', 'Office Supplies', 'Furniture', 'Raw Materials', 'Finished Goods', 'Consumables', 'Other'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private inventory: InventoryService,
    private auth: AuthService,
    private theme: ThemeService
  ) {}

  ngOnInit(): void {
    this.editId = this.route.snapshot.paramMap.get('id') || '';
    this.isEdit = !!this.editId;

    if (this.isEdit) {
      const item = this.inventory.getItemById(this.editId);
      if (item) {
        this.form = {
          name: item.name, sku: item.sku, category: item.category,
          quantity: item.quantity, unit: item.unit, unitPrice: item.unitPrice,
          lowStockThreshold: item.lowStockThreshold, supplier: item.supplier,
          location: item.location, description: item.description
        };
      } else {
        this.error = 'Item not found.';
      }
    }
    this.theme.darkMode$.subscribe(isDark => this.isDarkMode = isDark);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  onSubmit(): void {
    this.error = '';
    if (!this.form.name || !this.form.sku || !this.form.category) {
      this.error = 'Please fill in all required fields.';
      return;
    }
    this.saving = true;
    const user = this.auth.currentUser;
    
    if (this.isEdit) {
      this.inventory.updateItem(this.editId, this.form as any).subscribe({
        next: () => {
          this.success = 'Item updated successfully!';
          this.saving = false;
          setTimeout(() => this.router.navigate(['/inventory']), 1200);
        },
        error: (err) => {
          this.error = 'Failed to update item. Please try again.';
          this.saving = false;
          console.error('Update error:', err);
        }
      });
    } else {
      this.inventory.addItem({ ...this.form, createdBy: user?.id || '' } as any).subscribe({
        next: () => {
          this.success = 'Item added successfully!';
          this.saving = false;
          setTimeout(() => this.router.navigate(['/inventory']), 1200);
        },
        error: (err) => {
          this.error = 'Failed to add item. Please try again.';
          this.saving = false;
          console.error('Add error:', err);
        }
      });
    }
  }
}

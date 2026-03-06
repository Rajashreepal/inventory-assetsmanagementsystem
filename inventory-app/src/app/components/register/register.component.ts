import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <!-- Brand Panel -->
      <div class="auth-brand-panel">
        <div>
          <div class="brand-logo">Inven<span>Track</span></div>
          <div class="brand-tagline">Smart Inventory Management System</div>
        </div>
        <div class="mt-5">
          <h3 class="text-white mb-3" style="font-size:1.1rem;">Choose your role wisely</h3>
          <div class="d-flex flex-column gap-3" style="max-width:320px;">
            <div *ngFor="let r of roles" class="d-flex align-items-start gap-3 p-3 rounded"
              style="background:rgba(255,255,255,0.08);">
              <i class="bi {{r.icon}} mt-1" style="color:var(--accent); font-size:1.1rem;"></i>
              <div>
                <div class="text-white fw-600" style="font-size:0.9rem;">{{r.label}}</div>
                <div style="color:rgba(255,255,255,0.6); font-size:0.78rem;">{{r.desc}}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Panel -->
      <div class="auth-form-panel">
        <div class="mb-4">
          <div class="brand-logo" style="font-size:1.75rem; color:var(--primary);">Inven<span style="color:var(--accent);">Track</span></div>
        </div>
        <h2>Create account</h2>
        <p class="auth-subtitle">Join InvenTrack to manage your inventory</p>

        <div *ngIf="error" class="alert alert-danger d-flex align-items-center gap-2 mb-3" style="font-size:0.875rem;">
          <i class="bi bi-exclamation-triangle-fill"></i> {{error}}
        </div>
        <div *ngIf="success" class="alert alert-success d-flex align-items-center gap-2 mb-3" style="font-size:0.875rem;">
          <i class="bi bi-check-circle-fill"></i> {{success}}
        </div>

        <form (ngSubmit)="onSubmit()" #regForm="ngForm">
          <div class="mb-3">
            <label class="form-label">Full Name</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-person"></i></span>
              <input type="text" class="form-control" [(ngModel)]="name" name="name"
                placeholder="John Doe" required />
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label">Email Address</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-envelope"></i></span>
              <input type="email" class="form-control" [(ngModel)]="email" name="email"
                placeholder="you@example.com" required />
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label">Password</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-lock"></i></span>
              <input [type]="showPwd ? 'text' : 'password'" class="form-control"
                [(ngModel)]="password" name="password" placeholder="Min 6 characters" required minlength="6" />
              <button type="button" class="input-group-text" (click)="showPwd = !showPwd" style="cursor:pointer;">
                <i class="bi" [class.bi-eye]="!showPwd" [class.bi-eye-slash]="showPwd"></i>
              </button>
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label">Select Role</label>
            <div class="role-selector">
              <div *ngFor="let r of roles" class="role-card" [class.selected]="selectedRole === r.value"
                (click)="selectedRole = r.value">
                <i class="bi {{r.icon}}"></i>
                <span>{{r.label}}</span>
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn-auth w-100" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            <i *ngIf="!loading" class="bi bi-person-plus me-2"></i>
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <div class="divider"></div>

        <p class="text-center text-muted-sm">
          Already have an account?
          <a routerLink="/login" style="color:var(--primary);" class="fw-600">Sign in</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  selectedRole: UserRole = 'staff';
  error = '';
  success = '';
  loading = false;
  showPwd = false;

  roles = [
    { value: 'admin' as UserRole, label: 'Admin', icon: 'bi-shield-fill', desc: 'Full system access' },
    { value: 'manager' as UserRole, label: 'Manager', icon: 'bi-person-badge', desc: 'Manage inventory' },
    { value: 'staff' as UserRole, label: 'Staff', icon: 'bi-person', desc: 'View & stock ops' }
  ];

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = '';
    this.success = '';
    if (!this.name || !this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters.';
      return;
    }
    this.loading = true;
    
    this.auth.register(this.name, this.email, this.password, this.selectedRole).subscribe({
      next: (result) => {
        this.loading = false;
        if (result.success) {
          this.success = result.message + ' Redirecting to login...';
          setTimeout(() => this.router.navigate(['/login']), 1800);
        } else {
          this.error = result.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'An error occurred. Please try again.';
        console.error('Registration error:', err);
      }
    });
  }
}

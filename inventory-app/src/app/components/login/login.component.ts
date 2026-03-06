import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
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
        <ul class="brand-features mt-4">
          <li><i class="bi bi-box-seam"></i> Real-time stock tracking</li>
          <li><i class="bi bi-bell"></i> Automated low-stock alerts</li>
          <li><i class="bi bi-bar-chart"></i> Analytics dashboard</li>
          <li><i class="bi bi-shield-check"></i> Role-based access control</li>
          <li><i class="bi bi-arrow-left-right"></i> Stock In / Out management</li>
        </ul>
        <div class="mt-4 p-3 rounded" style="background:rgba(255,255,255,0.08); max-width:320px;">
          <div class="text-white-50 mb-2" style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1px;">Demo Credentials</div>
          <div *ngFor="let cred of demoCredentials" class="mb-1" style="font-size:0.82rem; color:rgba(255,255,255,0.8);">
            <strong style="color:var(--accent);">{{cred.role}}</strong>: {{cred.email}} / {{cred.pass}}
          </div>
        </div>
      </div>

      <!-- Form Panel -->
      <div class="auth-form-panel">
        <div class="mb-4">
          <div class="brand-logo" style="font-size:1.75rem; color:var(--primary);">Inven<span style="color:var(--accent);">Track</span></div>
        </div>
        <h2>Welcome back</h2>
        <p class="auth-subtitle">Sign in to your account to continue</p>

        <div *ngIf="error" class="alert alert-danger d-flex align-items-center gap-2 mb-3" style="font-size:0.875rem;">
          <i class="bi bi-exclamation-triangle-fill"></i> {{error}}
        </div>

        <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="mb-3">
            <label class="form-label">Email Address</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-envelope"></i></span>
              <input type="email" class="form-control" [(ngModel)]="email" name="email"
                placeholder="you@example.com" required />
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label">Password</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-lock"></i></span>
              <input [type]="showPwd ? 'text' : 'password'" class="form-control"
                [(ngModel)]="password" name="password" placeholder="Enter password" required />
              <button type="button" class="input-group-text" (click)="showPwd = !showPwd"
                style="cursor:pointer; border-left:none;">
                <i class="bi" [class.bi-eye]="!showPwd" [class.bi-eye-slash]="showPwd"></i>
              </button>
            </div>
          </div>

          <button type="submit" class="btn btn-auth w-100" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            <i *ngIf="!loading" class="bi bi-box-arrow-in-right me-2"></i>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="divider"></div>

        <p class="text-center text-muted-sm">
          Don't have an account?
          <a routerLink="/register" class="fw-600" style="color:var(--primary);">Create account</a>
        </p>

        <!-- Quick fill buttons for demo -->
        <div class="mt-3">
          <div class="text-muted-sm mb-2">Quick fill demo:</div>
          <div class="d-flex gap-2 flex-wrap">
            <button *ngFor="let cred of demoCredentials" type="button"
              class="btn btn-sm btn-outline-secondary"
              (click)="fillDemo(cred.email, cred.pass)">
              {{cred.role}}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;
  showPwd = false;

  demoCredentials = [
    { role: 'Admin', email: 'admin@inventrack.com', pass: 'admin123' },
    { role: 'Manager', email: 'manager@inventrack.com', pass: 'manager123' },
    { role: 'Staff', email: 'staff@inventrack.com', pass: 'staff123' }
  ];

  constructor(private auth: AuthService, private router: Router) {}

  fillDemo(email: string, pass: string): void {
    this.email = email;
    this.password = pass;
  }

  onSubmit(): void {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }
    this.loading = true;
    
    this.auth.login(this.email, this.password).subscribe({
      next: (result) => {
        this.loading = false;
        if (result.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error = result.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'An error occurred. Please try again.';
        console.error('Login error:', err);
      }
    });
  }
}

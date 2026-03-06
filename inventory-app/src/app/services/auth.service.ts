import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, AuthUser, UserRole } from '../models/user.model';
import { environment } from '../../environments/environment';

const AUTH_KEY = 'inventory_auth';
const TOKEN_KEY = 'auth_token';

interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: AuthUser;
}

interface RegisterResponse {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.loadCurrentUser());
  currentUser$ = this.currentUserSubject.asObservable();
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  private loadCurrentUser(): AuthUser | null {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  }

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          if (response.success && response.user && response.token) {
            localStorage.setItem(AUTH_KEY, JSON.stringify(response.user));
            localStorage.setItem(TOKEN_KEY, response.token);
            this.currentUserSubject.next(response.user);
          }
        })
      );
  }

  register(name: string, email: string, password: string, role: UserRole): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, { 
      name, 
      email, 
      password, 
      role 
    });
  }

  logout(): void {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
    this.currentUserSubject.next(null);
  }

  hasRole(roles: UserRole[]): boolean {
    return !!this.currentUser && roles.includes(this.currentUser.role);
  }
}

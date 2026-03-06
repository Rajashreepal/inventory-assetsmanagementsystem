import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login()', () => {
    it('should login successfully with correct credentials (admin)', () => {
      const result = service.login('admin@inventrack.com', 'admin123');
      expect(result.success).toBeTrue();
    });

    it('should fail login with wrong password', () => {
      const result = service.login('admin@inventrack.com', 'wrongpass');
      expect(result.success).toBeFalse();
      expect(result.message).toContain('Invalid');
    });

    it('should fail login with unknown email', () => {
      const result = service.login('nobody@test.com', 'pass');
      expect(result.success).toBeFalse();
    });

    it('should set currentUser after login', () => {
      service.login('manager@inventrack.com', 'manager123');
      expect(service.currentUser).toBeTruthy();
      expect(service.currentUser?.role).toBe('manager');
    });

    it('should set isLoggedIn to true after login', () => {
      service.login('admin@inventrack.com', 'admin123');
      expect(service.isLoggedIn).toBeTrue();
    });
  });

  describe('logout()', () => {
    it('should clear currentUser on logout', () => {
      service.login('admin@inventrack.com', 'admin123');
      service.logout();
      expect(service.currentUser).toBeNull();
    });

    it('should set isLoggedIn to false on logout', () => {
      service.login('admin@inventrack.com', 'admin123');
      service.logout();
      expect(service.isLoggedIn).toBeFalse();
    });
  });

  describe('register()', () => {
    it('should register a new user successfully', () => {
      const result = service.register('New User', 'new@test.com', 'pass123', 'staff');
      expect(result.success).toBeTrue();
    });

    it('should fail if email already exists', () => {
      service.register('Test', 'dup@test.com', 'pass', 'staff');
      const result = service.register('Test2', 'dup@test.com', 'pass2', 'manager');
      expect(result.success).toBeFalse();
      expect(result.message).toContain('already registered');
    });

    it('should allow login with newly registered user', () => {
      service.register('Test User', 'testuser@example.com', 'securepass', 'staff');
      const result = service.login('testuser@example.com', 'securepass');
      expect(result.success).toBeTrue();
    });
  });

  describe('hasRole()', () => {
    it('should return true for admin role when logged in as admin', () => {
      service.login('admin@inventrack.com', 'admin123');
      expect(service.hasRole(['admin'])).toBeTrue();
    });

    it('should return false for admin role when logged in as staff', () => {
      service.login('staff@inventrack.com', 'staff123');
      expect(service.hasRole(['admin'])).toBeFalse();
    });

    it('should return true for multiple roles check', () => {
      service.login('manager@inventrack.com', 'manager123');
      expect(service.hasRole(['admin', 'manager'])).toBeTrue();
    });

    it('should return false when not logged in', () => {
      expect(service.hasRole(['admin'])).toBeFalse();
    });
  });
});

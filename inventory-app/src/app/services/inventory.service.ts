import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { InventoryItem, StockTransaction, Alert } from '../models/inventory.model';
import { environment } from '../../environments/environment';

interface StockUpdateRequest {
  itemId: string;
  type: 'stock_in' | 'stock_out';
  quantity: number;
  reason: string;
  performedBy: string;
}

interface StockUpdateResponse {
  success: boolean;
  message: string;
}

interface DashboardStats {
  totalItems: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  recentTransactions: StockTransaction[];
  categoryBreakdown: Record<string, number>;
  items: InventoryItem[];
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private itemsSubject = new BehaviorSubject<InventoryItem[]>([]);
  private transactionsSubject = new BehaviorSubject<StockTransaction[]>([]);
  private alertsSubject = new BehaviorSubject<Alert[]>([]);

  items$ = this.itemsSubject.asObservable();
  transactions$ = this.transactionsSubject.asObservable();
  alerts$ = this.alertsSubject.asObservable();

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {
    this.loadAllData();
  }

  private loadAllData(): void {
    this.http.get<InventoryItem[]>(`${this.apiUrl}/inventory`).subscribe({
      next: (items) => this.itemsSubject.next(items),
      error: (err) => console.error('Error loading items:', err)
    });

    this.http.get<StockTransaction[]>(`${this.apiUrl}/transactions`).subscribe({
      next: (txns) => this.transactionsSubject.next(txns),
      error: (err) => console.error('Error loading transactions:', err)
    });

    this.http.get<Alert[]>(`${this.apiUrl}/alerts`).subscribe({
      next: (alerts) => this.alertsSubject.next(alerts),
      error: (err) => console.error('Error loading alerts:', err)
    });
  }

  // ── CRUD ──────────────────────────────────────────────────
  getItems(): InventoryItem[] {
    return this.itemsSubject.value;
  }

  getItemById(id: string): InventoryItem | undefined {
    return this.itemsSubject.value.find(i => i.id === id);
  }

  addItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(`${this.apiUrl}/inventory`, item)
      .pipe(
        tap(() => this.refreshItems())
      );
  }

  updateItem(id: string, item: InventoryItem): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/inventory/${id}`, item)
      .pipe(
        tap(() => this.refreshItems())
      );
  }

  deleteItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/inventory/${id}`)
      .pipe(
        tap(() => this.refreshItems())
      );
  }

  // ── Stock Operations ──────────────────────────────────────
  updateStock(
    itemId: string,
    type: 'stock_in' | 'stock_out',
    quantity: number,
    reason: string,
    performedBy: string
  ): Observable<StockUpdateResponse> {
    const request: StockUpdateRequest = {
      itemId,
      type,
      quantity,
      reason,
      performedBy
    };

    return this.http.post<StockUpdateResponse>(`${this.apiUrl}/inventory/stock`, request)
      .pipe(
        tap(() => {
          this.refreshItems();
          this.refreshTransactions();
          this.refreshAlerts();
        })
      );
  }

  // ── Alert Logic ───────────────────────────────────────────
  acknowledgeAlert(alertId: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/alerts/${alertId}/acknowledge`, {})
      .pipe(
        tap(() => this.refreshAlerts())
      );
  }

  acknowledgeAll(): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/alerts/acknowledge-all`, {})
      .pipe(
        tap(() => this.refreshAlerts())
      );
  }

  getUnacknowledgedCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/alerts/unacknowledged-count`);
  }

  // ── Dashboard Stats ────────────────────────────────────────
  getDashboardStats(): DashboardStats {
    const items = this.itemsSubject.value;
    const transactions = this.transactionsSubject.value;
    const alerts = this.alertsSubject.value;

    const totalItems = items.length;
    const totalValue = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const lowStockCount = alerts.filter(a => a.type === 'low_stock').length;
    const outOfStockCount = alerts.filter(a => a.type === 'out_of_stock').length;
    const recentTransactions = transactions.slice(0, 10);

    const categoryBreakdown = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalItems, totalValue, lowStockCount, outOfStockCount, recentTransactions, categoryBreakdown, items };
  }

  getTransactions(): StockTransaction[] {
    return this.transactionsSubject.value;
  }

  // ── Refresh Methods ───────────────────────────────────────
  private refreshItems(): void {
    this.http.get<InventoryItem[]>(`${this.apiUrl}/inventory`).subscribe({
      next: (items) => this.itemsSubject.next(items),
      error: (err) => console.error('Error refreshing items:', err)
    });
  }

  private refreshTransactions(): void {
    this.http.get<StockTransaction[]>(`${this.apiUrl}/transactions`).subscribe({
      next: (txns) => this.transactionsSubject.next(txns),
      error: (err) => console.error('Error refreshing transactions:', err)
    });
  }

  private refreshAlerts(): void {
    this.http.get<Alert[]>(`${this.apiUrl}/alerts`).subscribe({
      next: (alerts) => this.alertsSubject.next(alerts),
      error: (err) => console.error('Error refreshing alerts:', err)
    });
  }
}

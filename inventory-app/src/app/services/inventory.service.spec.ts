import { TestBed } from '@angular/core/testing';
import { InventoryService } from './inventory.service';
import { InventoryItem } from '../models/inventory.model';

describe('InventoryService', () => {
  let service: InventoryService;

  // Helper to create a mock item
  function mockItem(overrides: Partial<InventoryItem> = {}): InventoryItem {
    return {
      id: 'test-item-1',
      name: 'Test Widget',
      sku: 'TEST-001',
      category: 'Electronics',
      quantity: 50,
      unit: 'pcs',
      unitPrice: 100,
      lowStockThreshold: 10,
      supplier: 'ACME',
      location: 'Warehouse A',
      description: 'A test item',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'u1',
      ...overrides
    };
  }

  beforeEach(() => {
    // Clear localStorage before each test for isolation
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(InventoryService);
    // Clear seeded data for clean tests
    localStorage.clear();
    (service as any).itemsSubject.next([]);
    (service as any).transactionsSubject.next([]);
    (service as any).alertsSubject.next([]);
  });

  // ─────────────────────────────────────────────────────────────
  // Stock Update Logic Tests
  // ─────────────────────────────────────────────────────────────

  describe('updateStock() — stock update logic', () => {

    it('should return error when item not found', () => {
      const result = service.updateStock('nonexistent', 'stock_in', 10, 'test', 'Admin');
      expect(result.success).toBeFalse();
      expect(result.message).toContain('not found');
    });

    it('should return error when quantity is zero', () => {
      const item = mockItem();
      service.addItem(item);
      const result = service.updateStock(item.id, 'stock_in', 0, 'test', 'Admin');
      expect(result.success).toBeFalse();
      expect(result.message).toContain('greater than 0');
    });

    it('should return error when quantity is negative', () => {
      const item = mockItem();
      service.addItem(item);
      const result = service.updateStock(item.id, 'stock_in', -5, 'test', 'Admin');
      expect(result.success).toBeFalse();
    });

    it('should successfully add stock (stock_in)', () => {
      const item = mockItem({ quantity: 20 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const result = service.updateStock(addedId, 'stock_in', 30, 'Purchase order', 'Admin');
      expect(result.success).toBeTrue();

      const updated = service.getItemById(addedId);
      expect(updated?.quantity).toBe(50);
    });

    it('should successfully remove stock (stock_out)', () => {
      const item = mockItem({ quantity: 50 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const result = service.updateStock(addedId, 'stock_out', 15, 'Sales order', 'Manager');
      expect(result.success).toBeTrue();

      const updated = service.getItemById(addedId);
      expect(updated?.quantity).toBe(35);
    });

    it('should allow stock_out to reduce quantity to exactly zero', () => {
      const item = mockItem({ quantity: 10 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const result = service.updateStock(addedId, 'stock_out', 10, 'Last units', 'Staff');
      expect(result.success).toBeTrue();

      const updated = service.getItemById(addedId);
      expect(updated?.quantity).toBe(0);
    });

    it('should reject stock_out when quantity exceeds available stock', () => {
      const item = mockItem({ quantity: 5 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const result = service.updateStock(addedId, 'stock_out', 10, 'Over withdrawal', 'Staff');
      expect(result.success).toBeFalse();
      expect(result.message).toContain('Insufficient stock');
    });

    it('should reject stock_out of 0 quantity item', () => {
      const item = mockItem({ quantity: 0 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const result = service.updateStock(addedId, 'stock_out', 1, 'No stock', 'Staff');
      expect(result.success).toBeFalse();
    });

    it('should record a transaction on successful stock_in', () => {
      const item = mockItem({ quantity: 10 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const before = service.getTransactions().length;
      service.updateStock(addedId, 'stock_in', 5, 'Restock', 'Admin');
      const after = service.getTransactions().length;

      expect(after).toBe(before + 1);
      const txn = service.getTransactions()[0];
      expect(txn.type).toBe('stock_in');
      expect(txn.quantity).toBe(5);
      expect(txn.previousQty).toBe(10);
      expect(txn.newQty).toBe(15);
    });

    it('should record a transaction on successful stock_out', () => {
      const item = mockItem({ quantity: 30 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      service.updateStock(addedId, 'stock_out', 12, 'Order fulfillment', 'Staff');
      const txn = service.getTransactions()[0];

      expect(txn.type).toBe('stock_out');
      expect(txn.quantity).toBe(12);
      expect(txn.previousQty).toBe(30);
      expect(txn.newQty).toBe(18);
    });

    it('should NOT record a transaction on failed stock operation', () => {
      const item = mockItem({ quantity: 5 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      const before = service.getTransactions().length;
      service.updateStock(addedId, 'stock_out', 100, 'Fail', 'Admin');
      const after = service.getTransactions().length;

      expect(after).toBe(before); // No new transaction
    });
  });

  // ─────────────────────────────────────────────────────────────
  // Alert Triggering Logic Tests
  // ─────────────────────────────────────────────────────────────

  describe('regenerateAlerts() — alert triggering logic', () => {

    it('should generate a low_stock alert when quantity <= threshold', () => {
      const items = [mockItem({ quantity: 5, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        const alert = alerts.find(a => a.type === 'low_stock');
        expect(alert).toBeTruthy();
        expect(alert?.currentQty).toBe(5);
      });
    });

    it('should generate an out_of_stock alert when quantity is 0', () => {
      const items = [mockItem({ quantity: 0, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        const alert = alerts.find(a => a.type === 'out_of_stock');
        expect(alert).toBeTruthy();
        expect(alert?.currentQty).toBe(0);
      });
    });

    it('should NOT generate an alert when quantity is above threshold', () => {
      const items = [mockItem({ quantity: 50, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        expect(alerts.length).toBe(0);
      });
    });

    it('should generate alert exactly at threshold boundary', () => {
      const items = [mockItem({ quantity: 10, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        expect(alerts.length).toBeGreaterThan(0);
        expect(alerts[0].type).toBe('low_stock');
      });
    });

    it('should NOT generate alert for quantity one above threshold', () => {
      const items = [mockItem({ quantity: 11, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        expect(alerts.length).toBe(0);
      });
    });

    it('should generate alert after stock_out triggers low stock', () => {
      const item = mockItem({ quantity: 15, lowStockThreshold: 10 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      service.updateStock(addedId, 'stock_out', 8, 'Used in production', 'Admin');

      service.alerts$.subscribe(alerts => {
        expect(alerts.length).toBeGreaterThan(0);
        const alert = alerts.find(a => a.itemId === addedId);
        expect(alert).toBeTruthy();
        expect(alert?.type).toBe('low_stock');
      });
    });

    it('should remove alert when stock_in restores quantity above threshold', () => {
      const item = mockItem({ quantity: 3, lowStockThreshold: 10 });
      service.addItem(item);
      const addedId = service.getItems()[0].id;

      // Should be low
      service.regenerateAlerts(service.getItems());

      // Now restock
      service.updateStock(addedId, 'stock_in', 50, 'Restock', 'Admin');

      service.alerts$.subscribe(alerts => {
        const alert = alerts.find(a => a.itemId === addedId);
        expect(alert).toBeUndefined();
      });
    });

    it('should handle multiple items with mixed stock levels', () => {
      const items = [
        mockItem({ id: 'a1', quantity: 100, lowStockThreshold: 10 }),   // fine
        mockItem({ id: 'a2', quantity: 3, lowStockThreshold: 10 }),     // low
        mockItem({ id: 'a3', quantity: 0, lowStockThreshold: 5 }),      // out
      ];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        expect(alerts.length).toBe(2);
        const ids = alerts.map(a => a.itemId);
        expect(ids).toContain('a2');
        expect(ids).toContain('a3');
        expect(ids).not.toContain('a1');
      });
    });

    it('should preserve acknowledged state when regenerating alerts', () => {
      const items = [mockItem({ quantity: 3, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        if (alerts.length > 0) {
          service.acknowledgeAlert(alerts[0].id);
          // Regenerate — acknowledged should persist
          service.regenerateAlerts(items);
          service.alerts$.subscribe(updated => {
            expect(updated[0].acknowledged).toBeTrue();
          });
        }
      });
    });
  });

  // ─────────────────────────────────────────────────────────────
  // CRUD Tests
  // ─────────────────────────────────────────────────────────────

  describe('CRUD operations', () => {

    it('should add a new item', () => {
      const item = mockItem();
      service.addItem(item);
      expect(service.getItems().length).toBe(1);
    });

    it('should update item details', () => {
      const item = mockItem({ name: 'Old Name' });
      service.addItem(item);
      const id = service.getItems()[0].id;

      service.updateItem(id, { name: 'New Name' });
      expect(service.getItemById(id)?.name).toBe('New Name');
    });

    it('should delete an item', () => {
      const item = mockItem();
      service.addItem(item);
      const id = service.getItems()[0].id;

      service.deleteItem(id);
      expect(service.getItems().length).toBe(0);
      expect(service.getItemById(id)).toBeUndefined();
    });

    it('should return undefined for a nonexistent item id', () => {
      expect(service.getItemById('no-such-id')).toBeUndefined();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // Alert Acknowledgement Tests
  // ─────────────────────────────────────────────────────────────

  describe('acknowledgeAlert()', () => {

    it('should mark a single alert as acknowledged', () => {
      const items = [mockItem({ quantity: 2, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        if (alerts.length > 0) {
          const id = alerts[0].id;
          service.acknowledgeAlert(id);
          service.alerts$.subscribe(updated => {
            const alert = updated.find(a => a.id === id);
            expect(alert?.acknowledged).toBeTrue();
          });
        }
      });
    });

    it('should acknowledge all alerts at once', () => {
      const items = [
        mockItem({ id: 'x1', quantity: 2, lowStockThreshold: 10 }),
        mockItem({ id: 'x2', quantity: 0, lowStockThreshold: 5 }),
      ];
      service.regenerateAlerts(items);

      service.acknowledgeAll();

      service.alerts$.subscribe(alerts => {
        alerts.forEach(a => expect(a.acknowledged).toBeTrue());
      });
    });
  });

  // ─────────────────────────────────────────────────────────────
  // Unacknowledged Count Tests
  // ─────────────────────────────────────────────────────────────

  describe('getUnacknowledgedCount()', () => {

    it('should return 0 when no alerts exist', (done) => {
      service.getUnacknowledgedCount().subscribe(count => {
        expect(count).toBe(0);
        done();
      });
    });

    it('should return correct count of unacknowledged alerts', (done) => {
      const items = [
        mockItem({ id: 'c1', quantity: 2, lowStockThreshold: 10 }),
        mockItem({ id: 'c2', quantity: 0, lowStockThreshold: 5 }),
      ];
      service.regenerateAlerts(items);

      service.getUnacknowledgedCount().subscribe(count => {
        if (count > 0) {
          expect(count).toBe(2);
          done();
        }
      });
    });

    it('should decrease after acknowledging an alert', (done) => {
      const items = [mockItem({ quantity: 1, lowStockThreshold: 10 })];
      service.regenerateAlerts(items);

      service.alerts$.subscribe(alerts => {
        if (alerts.length > 0) {
          service.acknowledgeAlert(alerts[0].id);
          service.getUnacknowledgedCount().subscribe(count => {
            expect(count).toBe(0);
            done();
          });
        }
      });
    });
  });
});

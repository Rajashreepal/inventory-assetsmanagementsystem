export type ItemCategory = 'Electronics' | 'Office Supplies' | 'Furniture' | 'Raw Materials' | 'Finished Goods' | 'Consumables' | 'Other';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: ItemCategory;
  quantity: number;
  unit: string;
  unitPrice: number;
  lowStockThreshold: number;
  supplier: string;
  location: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface StockTransaction {
  id: string;
  itemId: string;
  itemName: string;
  type: 'stock_in' | 'stock_out';
  quantity: number;
  previousQty: number;
  newQty: number;
  reason: string;
  performedBy: string;
  timestamp: Date;
}

export interface Alert {
  id: string;
  itemId: string;
  itemName: string;
  sku: string;
  currentQty: number;
  threshold: number;
  type: 'low_stock' | 'out_of_stock';
  acknowledged: boolean;
  createdAt: Date;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  purchasePrice: number;
  sellingPrice: number;
  category: 'dish' | 'drink' | 'other';
}

export interface Expense {
  id?: string;
  date: Date;
  amount: number;
  description: string;
}
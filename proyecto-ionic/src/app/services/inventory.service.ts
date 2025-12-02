import { Injectable } from '@angular/core';
import { InventoryItem, Expense } from '../models/inventory.model';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private readonly INVENTORY_KEY = 'restaurant_inventory';
  private readonly EXPENSES_KEY = 'restaurant_expenses';

  constructor() {
    this.initializeInventory();
  }

  getInventory(): Observable<InventoryItem[]> {
    const inventory = this.getInventoryItems();
    return of(inventory);
  }

  updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<void> {
    const inventory = this.getInventoryItems();
    const index = inventory.findIndex(item => item.id === id);
    if (index !== -1) {
      inventory[index] = { ...inventory[index], ...updates };
      localStorage.setItem(this.INVENTORY_KEY, JSON.stringify(inventory));
    }
    return Promise.resolve();
  }

  addInventoryItem(item: InventoryItem): Promise<void> {
    const inventory = this.getInventoryItems();
    inventory.push(item);
    localStorage.setItem(this.INVENTORY_KEY, JSON.stringify(inventory));
    return Promise.resolve();
  }

  deleteInventoryItem(id: string): Promise<void> {
    const inventory = this.getInventoryItems();
    const filteredInventory = inventory.filter(item => item.id !== id);
    localStorage.setItem(this.INVENTORY_KEY, JSON.stringify(filteredInventory));
    return Promise.resolve();
  }

  addExpense(expense: Expense): Promise<string> {
    const expenses = this.getExpensesList();
    const id = Date.now().toString();
    const expenseWithId = { ...expense, id };
    expenses.push(expenseWithId);
    localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenses));
    return Promise.resolve(id);
  }

  getExpenses(): Observable<Expense[]> {
    const expenses = this.getExpensesList();
    return of(expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }

  private getInventoryItems(): InventoryItem[] {
    const data = localStorage.getItem(this.INVENTORY_KEY);
    return data ? JSON.parse(data) : [];
  }

  private getExpensesList(): Expense[] {
    const data = localStorage.getItem(this.EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  }

  // Initialize some inventory
  private initializeInventory() {
    if (this.getInventoryItems().length === 0) {
      const items: InventoryItem[] = [
        { id: '1', name: 'Café Molido', stock: 50, purchasePrice: 15000, sellingPrice: 25000, category: 'drink' },
        { id: '2', name: 'Leche', stock: 100, purchasePrice: 2000, sellingPrice: 3000, category: 'drink' },
        { id: '3', name: 'Panetón', stock: 200, purchasePrice: 3000, sellingPrice: 5000, category: 'dish' },
        { id: '4', name: 'Chocolate', stock: 150, purchasePrice: 4000, sellingPrice: 6000, category: 'drink' },
        { id: '5', name: 'Croissants', stock: 80, purchasePrice: 5000, sellingPrice: 8000, category: 'dish' },
        { id: '6', name: 'Galletas', stock: 120, purchasePrice: 1500, sellingPrice: 2500, category: 'dish' },
        { id: '7', name: 'Té', stock: 60, purchasePrice: 3000, sellingPrice: 4000, category: 'drink' },
        { id: '8', name: 'Azúcar', stock: 90, purchasePrice: 1000, sellingPrice: 1500, category: 'other' }
      ];
      localStorage.setItem(this.INVENTORY_KEY, JSON.stringify(items));
    }
  }
}
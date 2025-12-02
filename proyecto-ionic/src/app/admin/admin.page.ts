import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ReservationService } from '../services/reservation.service';
import { InventoryService } from '../services/inventory.service';
import { MenuService } from '../services/menu.service';
import { Auth } from '../services/auth';
import { Observable } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
})
export class AdminPage implements OnInit, OnDestroy {

  @ViewChild('incomeChart', { static: true }) incomeChartRef!: ElementRef;
  @ViewChild('productsChart', { static: true }) productsChartRef!: ElementRef;

  totalIncome: number = 0;
  approvedReservationsCount: number = 0;
  totalOwed: number = 0;
  reservations$: Observable<any[]> | null = null;
  inventory$: Observable<any[]> | null = null;
  allReservations: any[] = [];
  pendingReservations: any[] = [];
  filteredReservations: any[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  orderQuantities: { [key: string]: number } = {};
  incomeChartInstance: Chart | null = null;
  productsChartInstance: Chart | null = null;
  orderingInProgress: { [key: string]: boolean } = {};
  newProduct: any = { name: '', category: 'dish', stock: 0, purchasePrice: 0, sellingPrice: 0 };

  private readonly OWED_STORAGE_KEY = 'admin_total_owed';

  constructor(
    private reservationService: ReservationService,
    private inventoryService: InventoryService,
    private menuService: MenuService,
    private authService: Auth,
    private router: Router,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    this.reservations$ = this.reservationService.getAllReservations();
    this.inventory$ = this.inventoryService.getInventory();

    // Subscribe to reservations to get real-time updates
    this.reservations$.subscribe(reservations => {
      this.allReservations = reservations;
      this.pendingReservations = reservations.filter(res => res.status === 'pending');
      this.filterReservations();
    });

    // Load total owed from localStorage
    this.loadTotalOwed();

    // Create test reservations if none exist
    this.createTestReservations();
    
    // Initialize sample data if needed
    this.initializeSampleData();

    this.calculateTotalIncome();
    this.createIncomeChart();
    this.createProductsChart();
  }

  private initializeSampleData() {
    // Subscribe to check if we have inventory data, if not, initialize inventory for all menu items
    if (this.inventory$) {
      this.inventory$.subscribe(inventory => {
        if (!inventory || inventory.length === 0) {
          // Get all menu items and create inventory entries for them
          const menuItems = this.menuService.getMenuItems();

          menuItems.forEach((menuItem, index) => {
            const inventoryItem = {
              id: menuItem.id,
              name: menuItem.name,
              stock: Math.floor(Math.random() * 100) + 20, // Random stock between 20-120
              purchasePrice: Math.floor(menuItem.price * 0.6), // Purchase price is 60% of selling price
              sellingPrice: menuItem.price,
              category: menuItem.category
            };

            this.inventoryService.updateInventoryItem(inventoryItem.id, inventoryItem);
          });
        }
      });
    }
  }

  private createTestReservations() {
    // Check if we already have reservations
    if (this.allReservations.length > 0) return;

    // Create some test pending reservations for admin testing
    const testReservations = [
      {
        id: 'test1',
        userId: 'admin-test',
        date: '2025-12-02',
        time: '14:30',
        paymentMethod: 'efectivo',
        items: [
          { menuItem: { id: '1', name: 'Café Americano', description: '', price: 2500, category: 'drink' as const, type: 'non-alcoholic' as const }, quantity: 2 },
          { menuItem: { id: '5', name: 'Croissants', description: '', price: 8000, category: 'dish' as const, type: 'non-alcoholic' as const }, quantity: 1 }
        ],
        table: '5',
        numberOfPeople: 2,
        decoration: 'ninguna',
        total: 13000,
        status: 'pending' as const,
        createdAt: new Date()
      },
      {
        id: 'test2',
        userId: 'admin-test',
        date: '2025-12-03',
        time: '10:15',
        paymentMethod: 'tarjeta',
        items: [
          { menuItem: { id: '2', name: 'Cappuccino', description: '', price: 3500, category: 'drink' as const, type: 'non-alcoholic' as const }, quantity: 3 },
          { menuItem: { id: '6', name: 'Galletas', description: '', price: 2500, category: 'dish' as const, type: 'non-alcoholic' as const }, quantity: 2 }
        ],
        table: '3',
        numberOfPeople: 3,
        decoration: 'globos',
        total: 15500,
        status: 'pending' as const,
        createdAt: new Date()
      },
      {
        id: 'test3',
        userId: 'admin-test',
        date: '2025-12-01',
        time: '16:00',
        paymentMethod: 'efectivo',
        items: [
          { menuItem: { id: '4', name: 'Chocolate', description: '', price: 6000, category: 'drink' as const, type: 'non-alcoholic' as const }, quantity: 1 },
          { menuItem: { id: '5', name: 'Croissants', description: '', price: 8000, category: 'dish' as const, type: 'non-alcoholic' as const }, quantity: 2 }
        ],
        table: '1',
        numberOfPeople: 1,
        decoration: 'ninguna',
        total: 20000,
        status: 'pending' as const,
        createdAt: new Date()
      }
    ];

    // Add test reservations to storage
    testReservations.forEach(reservation => {
      this.reservationService.createReservation(reservation);
    });
  }

  calculateTotalIncome() {
    this.reservations$?.subscribe(reservations => {
      const approvedReservations = reservations.filter(res => res.status === 'approved');
      this.approvedReservationsCount = approvedReservations.length;
      this.totalIncome = approvedReservations.reduce((sum, res) => sum + res.total, 0);
      this.updateIncomeChart();
    });
  }

  async approveReservation(id: string) {
    await this.reservationService.updateReservationStatus(id, 'approved', new Date());
    
    // Update local data immediately
    const reservation = this.allReservations.find(r => r.id === id);
    if (reservation) {
      reservation.status = 'approved';
      reservation.approvedAt = new Date();
      this.pendingReservations = this.pendingReservations.filter(r => r.id !== id);
    }
    
    // Recalculate totals
    this.calculateTotalIncome();
    
    const toast = await this.toastCtrl.create({
      message: 'Reserva aprobada exitosamente',
      duration: 2000,
      color: 'success'
    });
    toast.present();
  }

  async rejectReservation(id: string) {
    await this.reservationService.updateReservationStatus(id, 'rejected');
    
    // Update local data immediately
    this.pendingReservations = this.pendingReservations.filter(r => r.id !== id);
    
    const toast = await this.toastCtrl.create({
      message: 'Reserva rechazada',
      duration: 2000,
      color: 'warning'
    });
    toast.present();
  }

  createIncomeChart() {
    // Create pie chart for monthly income over last 12 months
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const currentDate = new Date();
    const labels = [];
    const data = [];

    // Generate last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      labels.push(monthNames[date.getMonth()]);
      data.push(Math.floor(Math.random() * 50000) + 10000); // Sample data
    }

    // Find max value and make it larger
    const maxValue = Math.max(...data);
    const maxIndex = data.indexOf(maxValue);
    data[maxIndex] = maxValue * 1.5; // Make the highest month 50% larger

    this.incomeChartInstance = new Chart(this.incomeChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `$${context.parsed.toLocaleString()}`;
              }
            }
          }
        }
      }
    });
  }

  updateIncomeChart() {
    // Update chart with real data from approved reservations
    if (this.incomeChartInstance && this.reservations$) {
      this.reservations$.subscribe(reservations => {
        const approvedReservations = reservations.filter(res => res.status === 'approved');

        // Group by month
        const monthData: { [key: string]: number } = {};
        approvedReservations.forEach(res => {
          const date = new Date(res.date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthData[monthKey] = (monthData[monthKey] || 0) + res.total;
        });

        // Create labels for last 12 months
        const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const currentDate = new Date();
        const labels = [];
        const data = [];

        for (let i = 11; i >= 0; i--) {
          const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          labels.push(monthNames[date.getMonth()]);
          data.push(monthData[monthKey] || 0);
        }

        // Make the highest month larger
        const maxValue = Math.max(...data);
        if (maxValue > 0) {
          const maxIndex = data.indexOf(maxValue);
          data[maxIndex] = maxValue * 1.5;
        }

        if (this.incomeChartInstance && this.incomeChartInstance.data) {
          this.incomeChartInstance.data.labels = labels;
          this.incomeChartInstance.data.datasets[0].data = data;
          this.incomeChartInstance.update();
        }
      });
    }
  }

  createProductsChart() {
    // Create pie chart for best-selling products
    this.productsChartInstance = new Chart(this.productsChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: ['Café Americano', 'Cappuccino', 'Croissants', 'Chocolate', 'Té'],
        datasets: [{
          data: [45, 25, 15, 10, 5], // Sample data - will be updated with real data
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.label}: ${context.parsed}%`;
              }
            }
          }
        }
      }
    });

    this.updateProductsChart();
  }

  updateProductsChart() {
    // Update with real product sales data
    if (this.productsChartInstance && this.reservations$) {
      this.reservations$.subscribe(reservations => {
        const approvedReservations = reservations.filter(res => res.status === 'approved');

        // Count product sales
        const productSales: { [key: string]: number } = {};
        approvedReservations.forEach(res => {
          res.items.forEach((item: any) => {
            const productName = item.menuItem.name;
            productSales[productName] = (productSales[productName] || 0) + item.quantity;
          });
        });

        // Get top 5 products
        const sortedProducts = Object.entries(productSales)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 5);

        if (sortedProducts.length > 0) {
          const labels = sortedProducts.map(([name]) => name);
          const data = sortedProducts.map(([, count]) => count);

          if (this.productsChartInstance && this.productsChartInstance.data) {
            this.productsChartInstance.data.labels = labels;
            this.productsChartInstance.data.datasets[0].data = data;
            this.productsChartInstance.update();
          }
        }
      });
    }
  }

  async orderProduct(item: any, quantity: number) {
    if (quantity <= 0) {
      const toast = await this.toastCtrl.create({
        message: 'Cantidad debe ser mayor a 0',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    // Set loading state
    this.orderingInProgress[item.id] = true;

    const cost = item.purchasePrice * quantity;

    try {
      // Add expense to the expenses table
      await this.inventoryService.addExpense({
        date: new Date(),
        amount: cost,
        description: `Pedido de ${quantity} ${item.name} - $${cost.toLocaleString()}`
      });

      // Update inventory stock
      await this.inventoryService.updateInventoryItem(item.id, { stock: item.stock + quantity });

      // Add to total owed
      this.totalOwed += cost;
      this.saveTotalOwed();

      // Clear the quantity input
      delete this.orderQuantities[item.id];

      const toast = await this.toastCtrl.create({
        message: `Pedido realizado: ${quantity} ${item.name} por $${cost.toLocaleString()}`,
        duration: 3000,
        color: 'success'
      });
      toast.present();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Error al procesar el pedido',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    } finally {
      // Clear loading state
      delete this.orderingInProgress[item.id];
    }
  }

  async updatePrice(item: any, newPrice: number) {
    await this.inventoryService.updateInventoryItem(item.id, { sellingPrice: newPrice });
    const toast = await this.toastCtrl.create({
      message: 'Precio actualizado',
      duration: 2000,
      color: 'success'
    });
    toast.present();
  }

  async addProduct() {
    if (!this.newProduct.name || !this.newProduct.stock || !this.newProduct.purchasePrice || !this.newProduct.sellingPrice) {
      const toast = await this.toastCtrl.create({
        message: 'Completa todos los campos',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    const product = {
      id: Date.now().toString(),
      name: this.newProduct.name,
      category: this.newProduct.category,
      stock: this.newProduct.stock,
      purchasePrice: this.newProduct.purchasePrice,
      sellingPrice: this.newProduct.sellingPrice
    };

    await this.inventoryService.addInventoryItem(product);

    // Reset form
    this.newProduct = { name: '', category: 'dish', stock: 0, purchasePrice: 0, sellingPrice: 0 };

    const toast = await this.toastCtrl.create({
      message: 'Producto agregado exitosamente',
      duration: 2000,
      color: 'success'
    });
    toast.present();
  }

  async deleteProduct(id: string) {
    await this.inventoryService.deleteInventoryItem(id);
    const toast = await this.toastCtrl.create({
      message: 'Producto eliminado',
      duration: 2000,
      color: 'success'
    });
    toast.present();
  }

  private loadTotalOwed() {
    const stored = localStorage.getItem(this.OWED_STORAGE_KEY);
    this.totalOwed = stored ? parseFloat(stored) : 0;
  }

  private saveTotalOwed() {
    localStorage.setItem(this.OWED_STORAGE_KEY, this.totalOwed.toString());
  }

  async payDebts() {
    if (this.totalOwed > 0) {
      this.totalOwed = 0;
      this.saveTotalOwed();
      const toast = await this.toastCtrl.create({
        message: 'Deudas pagadas exitosamente',
        duration: 2000,
        color: 'success'
      });
      toast.present();
    }
  }

  getPendingReservationsCount(): number {
    return this.pendingReservations.length;
  }

  getPendingReservations(): any[] {
    return this.pendingReservations;
  }

  filterReservations() {
    let filtered = [...this.allReservations];

    // Filter by status
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(res => res.status === this.statusFilter);
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(res =>
        res.date.toLowerCase().includes(term) ||
        res.time.toLowerCase().includes(term) ||
        res.table.toString().toLowerCase().includes(term) ||
        res.userId.toLowerCase().includes(term) ||
        res.numberOfPeople.toString().includes(term) ||
        res.total.toString().includes(term)
      );
    }

    this.filteredReservations = filtered;
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'approved': return 'Aprobada';
      case 'rejected': return 'Rechazada';
      default: return status;
    }
  }

  async logout() {
    await this.authService.logout();
    const toast = await this.toastCtrl.create({
      message: 'Sesión cerrada',
      duration: 2000,
      color: 'primary'
    });
    toast.present();
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    // Clean up charts to prevent memory leaks
    if (this.incomeChartInstance) {
      this.incomeChartInstance.destroy();
    }
    if (this.productsChartInstance) {
      this.productsChartInstance.destroy();
    }
  }

}

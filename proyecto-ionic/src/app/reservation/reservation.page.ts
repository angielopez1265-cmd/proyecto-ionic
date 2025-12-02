import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { MenuService } from '../services/menu.service';
import { TableService, Table } from '../services/table.service';
import { ReservationService } from '../services/reservation.service';
import { Auth } from '../services/auth';
import { MenuItem, Reservation, ReservationItem } from '../models/reservation.model';

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './reservation.page.html',
  styleUrls: ['./reservation.page.scss'],
})
export class ReservationPage implements OnInit {

  dateTime: string = '';
  paymentMethod: string = '';
  selectedItems: { [key: string]: number } = {};
  selectedTable: string = '';
  numberOfPeople: number = 1;
  selectedDecoration: string = '';
  total: number = 0;
  minDate: string = '';
  hasPendingReservations: boolean = false;

  menuItems: MenuItem[] = [];
  filteredMenuItems: MenuItem[] = [];
  selectedCategory: 'dishes' | 'drinks' = 'dishes';
  tables: Table[] = [];
  decorations: string[] = ['Flores naturales', 'Velas aromáticas', 'Música ambiental', 'Decoración temática colombiana', 'Ninguna'];

  constructor(
    private menuService: MenuService,
    private tableService: TableService,
    private reservationService: ReservationService,
    private authService: Auth,
    private toastCtrl: ToastController,
    private router: Router
  ) { }

  async ngOnInit() {
    // Verificar si el usuario tiene reservas pendientes
    await this.checkPendingReservations();
    
    this.menuItems = this.menuService.getMenuItems();
    this.filterMenuItems();
    this.tables = this.tableService.getTables();
    this.minDate = new Date().toISOString();
  }

  async checkPendingReservations() {
    // La funcionalidad de reservas pendientes está deshabilitada
    this.hasPendingReservations = false;
  }

  async showPendingReservationsMessage() {
    const toast = await this.toastCtrl.create({
      message: 'Ya tienes una reserva pendiente. Espera la aprobación del administrador antes de crear otra.',
      duration: 4000,
      color: 'warning',
      buttons: [
        {
          text: 'Ver Mis Reservas',
          handler: () => {
            this.router.navigate(['tabs/reservations']);
          }
        }
      ]
    });
    toast.present();
  }

  changeCategory(event: any) {
    const category = event.detail.value;
    if (category === 'dishes' || category === 'drinks') {
      this.selectedCategory = category;
      this.filterMenuItems();
    }
  }

  private filterMenuItems() {
    if (this.selectedCategory === 'dishes') {
      this.filteredMenuItems = this.menuItems.filter(item => item.category === 'dish');
    } else {
      this.filteredMenuItems = this.menuItems.filter(item => item.category === 'drink');
    }
  }

  goBack() {
    this.router.navigate(['tabs/profile']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  addItem(itemId: string) {
    if (!this.selectedItems[itemId]) {
      this.selectedItems[itemId] = 0;
    }
    this.selectedItems[itemId]++;
    this.calculateTotal();
  }

  removeItem(itemId: string) {
    if (this.selectedItems[itemId] > 0) {
      this.selectedItems[itemId]--;
      if (this.selectedItems[itemId] === 0) {
        delete this.selectedItems[itemId];
      }
    }
    this.calculateTotal();
  }

  getItemQuantity(itemId: string): number {
    return this.selectedItems[itemId] || 0;
  }

  calculateTotal() {
    this.total = this.getMenuTotal() + this.getDecorationCost();
  }

  getMenuTotal(): number {
    let menuTotal = 0;
    for (const itemId in this.selectedItems) {
      const item = this.menuService.getMenuItemById(itemId);
      if (item) {
        menuTotal += item.price * this.selectedItems[itemId];
      }
    }
    return menuTotal;
  }

  getDecorationCost(): number {
    // Simple decoration cost logic - can be expanded
    if (this.selectedDecoration && this.selectedDecoration !== 'Ninguna') {
      return 15000; // Fixed cost for decoration
    }
    return 0;
  }

  async submitReservation() {
    // Validar que no tenga reservas pendientes
    if (this.hasPendingReservations) {
      const toast = await this.toastCtrl.create({
        message: 'No puedes crear otra reserva mientras tengas una pendiente de aprobación.',
        duration: 3000,
        color: 'warning'
      });
      toast.present();
      this.router.navigate(['tabs/reservations']);
      return;
    }

    if (!this.dateTime || !this.paymentMethod || !this.selectedTable || Object.keys(this.selectedItems).length === 0) {
      const toast = await this.toastCtrl.create({
        message: 'Completa todos los campos requeridos',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    const user = await this.authService.getCurrentUser();
    if (!user) {
      const toast = await this.toastCtrl.create({
        message: 'Usuario no autenticado',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    // Parse dateTime to separate date and time
    const dateTimeObj = new Date(this.dateTime);
    const date = dateTimeObj.toISOString().split('T')[0]; // YYYY-MM-DD
    const time = dateTimeObj.toTimeString().substring(0, 5); // HH:MM

    const items: ReservationItem[] = [];
    for (const itemId in this.selectedItems) {
      const menuItem = this.menuService.getMenuItemById(itemId);
      if (menuItem) {
        items.push({
          menuItem,
          quantity: this.selectedItems[itemId]
        });
      }
    }

    const reservation: Reservation = {
      userId: user.uid,
      date: date,
      time: time,
      paymentMethod: this.paymentMethod,
      items,
      table: this.selectedTable,
      numberOfPeople: this.numberOfPeople,
      decoration: this.selectedDecoration,
      total: this.total,
      status: 'pending',
      createdAt: new Date()
    };

    try {
      await this.reservationService.createReservation(reservation);
      const toast = await this.toastCtrl.create({
        message: 'Reserva creada exitosamente. Espera aprobación del administrador.',
        duration: 3000,
        color: 'success'
      });
      toast.present();
      this.router.navigate(['tabs/profile']);
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Error al crear la reserva',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

}

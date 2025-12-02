import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ReservationService } from '../services/reservation.service';
import { Auth } from '../services/auth';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './reservations.page.html',
  styleUrls: ['./reservations.page.scss'],
})
export class ReservationsPage implements OnInit {

  reservations$: Observable<any[]> | null = null;
  filteredReservations: any[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';

  constructor(
    private reservationService: ReservationService,
    private authService: Auth,
    private toastCtrl: ToastController,
    private router: Router
  ) { }

  async ngOnInit() {
    const user = await this.authService.getCurrentUser();
    if (user) {
      this.reservations$ = this.reservationService.getReservationsByUser(user.uid);
      this.reservations$.subscribe(reservations => {
        this.filteredReservations = reservations || [];
        this.filterReservations();
      });
    }
  }

  filterReservations() {
    if (!this.reservations$) return;

    this.reservations$.subscribe(reservations => {
      let filtered = reservations || [];

      // Filter by search term
      if (this.searchTerm.trim()) {
        const search = this.searchTerm.toLowerCase();
        filtered = filtered.filter(res =>
          res.date.toLowerCase().includes(search) ||
          res.time.toLowerCase().includes(search) ||
          res.table.toString().includes(search) ||
          res.numberOfPeople.toString().includes(search)
        );
      }

      // Filter by status
      if (this.statusFilter !== 'all') {
        filtered = filtered.filter(res =>
          res.status.toLowerCase() === this.statusFilter
        );
      }

      this.filteredReservations = filtered;
    });
  }

  getStatusText(status: string): string {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'Confirmada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  }

  trackByReservationId(index: number, reservation: any): string {
    return reservation.id;
  }

  async cancelReservation(reservation: any) {
    try {
      await this.reservationService.updateReservationStatus(reservation.id, 'rejected');
      const toast = await this.toastCtrl.create({
        message: 'Reserva cancelada exitosamente',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      // Refresh the data
      this.ngOnInit();
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Error al cancelar la reserva',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  modifyReservation(reservation: any) {
    // Navigate to reservation page with the reservation data
    this.router.navigate(['/reservation'], {
      queryParams: { id: reservation.id }
    });
  }

  getReservationCount(status: string): number {
    if (!this.reservations$) return 0;

    // We need to get the original reservations, not filtered ones
    let count = 0;
    this.reservations$.subscribe(reservations => {
      count = (reservations || []).filter(res =>
        res.status.toLowerCase() === status
      ).length;
    });
    return count;
  }

  goToCreateReservation() {
    this.router.navigate(['/tabs/reservation']);
  }

}

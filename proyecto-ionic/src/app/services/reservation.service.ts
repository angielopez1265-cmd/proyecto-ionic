import { Injectable } from '@angular/core';
import { Reservation } from '../models/reservation.model';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  private readonly RESERVATIONS_KEY = 'restaurant_reservations';

  constructor() {}

  createReservation(reservation: Reservation): Promise<string> {
    const reservations = this.getReservations();
    const id = Date.now().toString();
    const reservationWithId = { ...reservation, id };
    reservations.push(reservationWithId);
    localStorage.setItem(this.RESERVATIONS_KEY, JSON.stringify(reservations));
    return Promise.resolve(id);
  }

  getReservationsByUser(userId: string): Observable<Reservation[]> {
    const reservations = this.getReservations().filter(r => r.userId === userId);
    return of(reservations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getAllReservations(): Observable<Reservation[]> {
    const reservations = this.getReservations();
    return of(reservations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  updateReservationStatus(id: string, status: 'pending' | 'approved' | 'rejected', approvedAt?: Date): Promise<void> {
    const reservations = this.getReservations();
    const index = reservations.findIndex(r => r.id === id);
    if (index !== -1) {
      reservations[index].status = status;
      if (approvedAt) {
        reservations[index].approvedAt = approvedAt;
      }
      localStorage.setItem(this.RESERVATIONS_KEY, JSON.stringify(reservations));
    }
    return Promise.resolve();
  }

  getReservationById(id: string): Observable<Reservation | undefined> {
    const reservation = this.getReservations().find(r => r.id === id);
    return of(reservation);
  }

  private getReservations(): Reservation[] {
    const data = localStorage.getItem(this.RESERVATIONS_KEY);
    return data ? JSON.parse(data) : [];
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {

  userRole: string = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) { }

  async ngOnInit() {
    const user = await this.authService.getCurrentUser();
    this.userRole = user?.role || 'user';
  }

  goToUserDashboard() {
    this.router.navigate(['/tabs']);
  }

  goToAdminDashboard() {
    this.router.navigate(['/admin']);
  }

  goToCreateReservation() {
    this.router.navigate(['/tabs/reservation']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}



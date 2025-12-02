import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';
import { User } from '../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {

  user: User | null = null;
  editing = false;

  constructor(
    private authService: Auth,
    private toastCtrl: ToastController,
    private router: Router
  ) { }

  async ngOnInit() {
    this.user = await this.authService.getCurrentUser();
  }

  toggleEdit() {
    this.editing = !this.editing;
  }

  cancelEdit() {
    this.editing = false;
    // Reload user data to discard changes
    this.ngOnInit();
  }

  async saveProfile() {
    if (this.user) {
      try {
        await this.authService.updateUserProfile(this.user.uid, {
          name: this.user.name,
          lastName: this.user.lastName,
          phone: this.user.phone,
          id: this.user.id,
          age: this.user.age,
          email: this.user.email
        });
        this.editing = false;
        const toast = await this.toastCtrl.create({
          message: 'Perfil actualizado',
          duration: 2000,
          color: 'success'
        });
        toast.present();
      } catch (error) {
        const toast = await this.toastCtrl.create({
          message: 'Error al actualizar perfil',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    }
  }

  /**
   * Getter para el role del usuario actual
   */
  get userRole(): string | null {
    return this.user?.role || null;
  }

  /**
   * Cerrar sesión y redirigir al login
   */
  async logout(): Promise<void> {
    try {
      this.authService.logout();
      const toast = await this.toastCtrl.create({
        message: 'Sesión cerrada exitosamente',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.router.navigate(['/login']);
    } catch (error) {
      const toast = await this.toastCtrl.create({
        message: 'Error al cerrar sesión',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  /**
   * Navegar al panel de usuario
   */
  goToUserDashboard(): void {
    this.router.navigate(['/tabs']);
  }

  /**
   * Navegar al panel de administrador
   */
  goToAdminDashboard(): void {
    this.router.navigate(['/admin']);
  }

}

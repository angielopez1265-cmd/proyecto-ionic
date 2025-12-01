import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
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
    private toastCtrl: ToastController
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

}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {

  constructor(
    private authService: Auth,
    private router: Router,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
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

  async toggleDarkMode(event: any) {
    const isDark = event.detail.checked;
    document.body.classList.toggle('dark', isDark);

    const toast = await this.toastCtrl.create({
      message: isDark ? 'Modo oscuro activado' : 'Modo claro activado',
      duration: 1500,
      color: 'primary'
    });
    toast.present();
  }

}

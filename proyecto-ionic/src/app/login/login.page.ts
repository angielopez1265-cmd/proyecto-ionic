import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  email: string = '';
  password: string = '';
  rememberMe: boolean = false;

  constructor(
    private router: Router,
    private authService: Auth,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    // Recover remembered email if available
    const remembered = localStorage.getItem('rememberMe_email');
    if (remembered) {
      this.email = remembered;
      this.rememberMe = true;
    }
  }

  isValidEmail(): boolean {
    // Simple email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email);
  }

  async onLogin() {
    // Validate email format
    if (!this.isValidEmail()) {
      const toast = await this.toastCtrl.create({
        message: 'Ingresa un correo electrónico válido',
        duration: 3000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    // Remember email if checkbox is selected
    if (this.rememberMe) {
      localStorage.setItem('rememberMe_email', this.email);
    } else {
      localStorage.removeItem('rememberMe_email');
    }

    try {
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/home']);
    } catch (err: any) {
      console.error('Login error', err);
      const toast = await this.toastCtrl.create({
        message: err.message || 'Error en el login',
        duration: 3000,
        color: 'danger'
      });
      toast.present();
    }
  }



}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {

  name: string = '';
  lastName: string = '';
  phone: string = '';
  id: string = '';
  age: number = 0;
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  termsAccepted: boolean = false;
  saving: boolean = false;

  constructor(
    private router: Router,
    private toastCtrl: ToastController,
    private authService: Auth
  ) { }

  ngOnInit() {
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  async onRegister() {
    if (!this.name || !this.lastName || !this.phone || !this.id || !this.age || !this.email || !this.password || !this.confirmPassword) {
      const toast = await this.toastCtrl.create({
        message: 'Completa todos los campos',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    if (this.password !== this.confirmPassword) {
      const toast = await this.toastCtrl.create({
        message: 'Las contraseñas no coinciden',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    if (!this.termsAccepted) {
      const toast = await this.toastCtrl.create({
        message: 'Debes aceptar los términos y condiciones',
        duration: 2000,
        color: 'warning'
      });
      toast.present();
      return;
    }

    this.saving = true;
    try {
      await this.authService.registerWithDetails({
        name: this.name,
        lastName: this.lastName,
        phone: this.phone,
        id: this.id,
        age: this.age,
        email: this.email
      }, this.password);
      const toast = await this.toastCtrl.create({
        message: 'Cuenta creada correctamente',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.router.navigate(['/home']);
    } catch (err: any) {
      console.error('Register error', err);
      const toast = await this.toastCtrl.create({
        message: err.message || 'Error al crear la cuenta',
        duration: 3000,
        color: 'danger'
      });
      toast.present();
    } finally {
      this.saving = false;
    }
  }



}

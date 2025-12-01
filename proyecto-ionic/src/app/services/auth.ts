import { Injectable } from '@angular/core';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly USERS_KEY = 'restaurant_users';
  private readonly CURRENT_USER_KEY = 'restaurant_current_user';

  constructor() {}

  async registerWithDetails(userData: Partial<User>, password: string): Promise<User> {
    const users = this.getUsers();

    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
      throw new Error('User already exists');
    }

    const uid = Date.now().toString();
    const user: User = {
      uid,
      name: userData.name!,
      lastName: userData.lastName!,
      phone: userData.phone!,
      id: userData.id!,
      age: userData.age!,
      email: userData.email!,
      role: userData.email === 'cajlpj@gmail.com' ? 'admin' : 'user',
      createdAt: new Date()
    };

    // Store password hash (in real app, use proper hashing)
    const userWithPassword = { ...user, password };
    users.push(userWithPassword);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

    // Auto login after registration
    this.setCurrentUser(user);

    return user;
  }

  async login(email: string, password: string): Promise<User> {
    const users = this.getUsers();
    let user = users.find(u => u.email === email && u.password === password);

    // Special case for admin login
    if (!user && email === 'cajlpj@gmail.com' && password === 'CRclass123@') {
      // Create admin user if doesn't exist
      const uid = 'admin_' + Date.now().toString();
      user = {
        uid,
        name: 'Admin',
        lastName: 'Sistema',
        phone: '',
        id: '',
        age: 0,
        email: 'cajlpj@gmail.com',
        role: 'admin',
        createdAt: new Date(),
        password: 'CRclass123@'
      };
      users.push(user);
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Remove password from user object
    const { password: _, ...userWithoutPassword } = user;
    this.setCurrentUser(userWithoutPassword);

    return userWithoutPassword;
  }

  async getCurrentUser(): Promise<User | null> {
    const userJson = localStorage.getItem(this.CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  async updateUserProfile(uid: string, updates: Partial<User>): Promise<void> {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.uid === uid);

    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

      // Update current user if it's the same user
      const currentUser = await this.getCurrentUser();
      if (currentUser && currentUser.uid === uid) {
        this.setCurrentUser({ ...currentUser, ...updates });
      }
    }
  }

  logout(): void {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  private getUsers(): any[] {
    const usersJson = localStorage.getItem(this.USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  }

  private setCurrentUser(user: User): void {
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }
}

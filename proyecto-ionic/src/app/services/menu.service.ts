import { Injectable } from '@angular/core';
import { MenuItem } from '../models/reservation.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private menuItems: MenuItem[] = [
    // Typical Dishes
    {
      id: '1',
      name: 'Bandeja Paisa',
      description: 'Plato típico colombiano con carne, chorizo, chicharrón, arroz, frijoles, plátano, huevo y arepa.',
      price: 25000,
      category: 'dish',
      type: 'typical'
    },
    {
      id: '2',
      name: 'Ajiaco',
      description: 'Sopa de pollo con papas, mazorca y guascas, acompañado de arroz y aguacate.',
      price: 18000,
      category: 'dish',
      type: 'typical'
    },
    {
      id: '3',
      name: 'Sancocho',
      description: 'Sopa de carne con yuca, plátano, papa y mazorca.',
      price: 20000,
      category: 'dish',
      type: 'typical'
    },
    {
      id: '4',
      name: 'Tamales',
      description: 'Masa de maíz rellena de carne, envuelta en hojas de plátano.',
      price: 12000,
      category: 'dish',
      type: 'typical'
    },
    {
      id: '5',
      name: 'Lechona',
      description: 'Cerdo asado relleno de arroz, garbanzos y especias.',
      price: 22000,
      category: 'dish',
      type: 'typical'
    },

    // Non-alcoholic Drinks
    {
      id: '6',
      name: 'Café Negro',
      description: 'Café colombiano tradicional.',
      price: 3000,
      category: 'drink',
      type: 'non-alcoholic'
    },
    {
      id: '7',
      name: 'Jugo de Lulo',
      description: 'Jugo natural de lulo.',
      price: 5000,
      category: 'drink',
      type: 'non-alcoholic'
    },
    {
      id: '8',
      name: 'Agua de Panela',
      description: 'Bebida dulce de panela con limón.',
      price: 4000,
      category: 'drink',
      type: 'non-alcoholic'
    },
    {
      id: '9',
      name: 'Gaseosa Colombiana',
      description: 'Refresco típico colombiano.',
      price: 3500,
      category: 'drink',
      type: 'non-alcoholic'
    },
    {
      id: '10',
      name: 'Limonada',
      description: 'Limonada fresca con hierbabuena.',
      price: 4500,
      category: 'drink',
      type: 'non-alcoholic'
    },

    // Alcoholic Drinks
    {
      id: '11',
      name: 'Aguardiente Antioqueño',
      description: 'Licor típico colombiano de anís.',
      price: 8000,
      category: 'drink',
      type: 'alcoholic'
    },
    {
      id: '12',
      name: 'Cerveza Águila',
      description: 'Cerveza colombiana lager.',
      price: 6000,
      category: 'drink',
      type: 'alcoholic'
    },
    {
      id: '13',
      name: 'Ron Medellín',
      description: 'Ron colombiano añejo.',
      price: 10000,
      category: 'drink',
      type: 'alcoholic'
    },
    {
      id: '14',
      name: 'Vino Colombiano',
      description: 'Vino tinto colombiano.',
      price: 15000,
      category: 'drink',
      type: 'alcoholic'
    },
    {
      id: '15',
      name: 'Chicha',
      description: 'Bebida fermentada de maíz.',
      price: 7000,
      category: 'drink',
      type: 'alcoholic'
    }
  ];

  getMenuItems() {
    return this.menuItems;
  }

  getMenuItemById(id: string) {
    return this.menuItems.find(item => item.id === id);
  }

  getDishes() {
    return this.menuItems.filter(item => item.category === 'dish');
  }

  getDrinks() {
    return this.menuItems.filter(item => item.category === 'drink');
  }

  getTypicalItems() {
    return this.menuItems.filter(item => item.type === 'typical');
  }

  getAlcoholicDrinks() {
    return this.menuItems.filter(item => item.type === 'alcoholic');
  }

  getNonAlcoholicDrinks() {
    return this.menuItems.filter(item => item.type === 'non-alcoholic');
  }
}
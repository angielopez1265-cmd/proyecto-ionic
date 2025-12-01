export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'dish' | 'drink';
  type: 'alcoholic' | 'non-alcoholic' | 'typical';
}

export interface ReservationItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Reservation {
  id?: string;
  userId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  paymentMethod: string;
  items: ReservationItem[];
  table: string;
  numberOfPeople: number;
  decoration: string;
  total: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  approvedAt?: Date;
}
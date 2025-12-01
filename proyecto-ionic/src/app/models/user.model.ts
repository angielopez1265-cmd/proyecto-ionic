export interface User {
  uid: string;
  name: string;
  lastName: string;
  phone: string;
  id: string;
  age: number;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
}
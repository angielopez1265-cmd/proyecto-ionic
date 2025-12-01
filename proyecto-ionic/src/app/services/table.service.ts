import { Injectable } from '@angular/core';

export interface Table {
  id: string;
  name: string;
  position: string;
  capacity: number;
}

@Injectable({
  providedIn: 'root'
})
export class TableService {

  private tables: Table[] = [
    { id: '1', name: 'Mesa 1', position: 'Cerca de la entrada principal', capacity: 4 },
    { id: '2', name: 'Mesa 2', position: 'Junto a la ventana con vista al jardín', capacity: 4 },
    { id: '3', name: 'Mesa 3', position: 'En el centro del salón', capacity: 6 },
    { id: '4', name: 'Mesa 4', position: 'Cerca de la barra', capacity: 2 },
    { id: '5', name: 'Mesa 5', position: 'En la terraza exterior', capacity: 8 },
    { id: '6', name: 'Mesa 6', position: 'Área privada al fondo', capacity: 4 },
    { id: '7', name: 'Mesa 7', position: 'Cerca de la cocina', capacity: 4 },
    { id: '8', name: 'Mesa 8', position: 'Zona VIP con iluminación especial', capacity: 6 },
    { id: '9', name: 'Mesa 9', position: 'Junto al escenario', capacity: 4 },
    { id: '10', name: 'Mesa 10', position: 'Área familiar amplia', capacity: 10 }
  ];

  getTables() {
    return this.tables;
  }

  getTableById(id: string) {
    return this.tables.find(table => table.id === id);
  }
}
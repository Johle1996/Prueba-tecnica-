import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import type { CarritoItem } from '../../services/carrito.service';

export interface ResumenCompraState {
  items: CarritoItem[];
  total: number;
}

@Component({
  selector: 'app-resumen-compra',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resumen-compra.component.html',
  styleUrl: './resumen-compra.component.css'
})
export class ResumenCompraComponent {
  items: CarritoItem[] = [];
  total = 0;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as ResumenCompraState | undefined;
    if (state?.items?.length) {
      this.items = state.items;
      this.total = state.total ?? this.calcularTotal();
    } else {
      this.router.navigate(['/mis-compras']);
    }
  }

  calcularTotal(): number {
    return this.items.reduce((sum, i) => sum + i.articulo.precio * i.cantidad, 0);
  }

  subtotal(item: CarritoItem): number {
    return item.articulo.precio * item.cantidad;
  }
}

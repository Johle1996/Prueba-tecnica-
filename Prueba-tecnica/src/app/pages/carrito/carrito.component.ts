import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { AuthService } from '../../services/auth.service';
import { PurchaseHistoryService } from '../../services/purchase-history.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css'
})
export class CarritoComponent {
  confirming = signal(false);
  message = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  constructor(
    public carritoService: CarritoService,
    private authService: AuthService,
    private purchaseHistoryService: PurchaseHistoryService,
    private router: Router
  ) {}

  setCantidad(articuloId: number, cantidad: number): void {
    this.carritoService.setCantidad(articuloId, cantidad);
  }

  remove(articuloId: number): void {
    this.carritoService.remove(articuloId);
  }

  confirmarCompra(): void {
    const cliente = this.authService.getCurrentCliente();
    const clienteId = cliente?.id ?? (cliente as { clienteId?: number } | null)?.clienteId;
    if (!cliente || clienteId == null || Number.isNaN(Number(clienteId))) {
      this.message.set({ type: 'error', text: 'Debes iniciar sesión.' });
      return;
    }
    const items = [...this.carritoService.carrito()];
    if (items.length === 0) {
      this.message.set({ type: 'error', text: 'El carrito está vacío.' });
      return;
    }

    this.confirming.set(true);
    this.message.set(null);

    const total = items.reduce((sum, i) => sum + i.articulo.precio * i.cantidad, 0);
    this.purchaseHistoryService.addPurchase(Number(clienteId), items);
    this.carritoService.clear();
    this.confirming.set(false);
    this.router.navigate(['/resumen-compra'], { state: { items, total } });
  }
}

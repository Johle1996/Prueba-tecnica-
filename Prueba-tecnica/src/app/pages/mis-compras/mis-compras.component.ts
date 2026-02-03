import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { PurchaseHistoryService, type Pedido } from '../../services/purchase-history.service';

@Component({
  selector: 'app-mis-compras',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-compras.component.html',
  styleUrl: './mis-compras.component.css'
})
export class MisComprasComponent implements OnInit {
  pedidos = signal<Pedido[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private purchaseHistoryService: PurchaseHistoryService
  ) {}

  ngOnInit(): void {
    const cliente = this.authService.getCurrentCliente();
    const clienteId = cliente?.id ?? (cliente as { clienteId?: number } | null)?.clienteId;
    if (!cliente || clienteId == null || Number.isNaN(Number(clienteId))) {
      this.error.set('Debes iniciar sesión.');
      this.loading.set(false);
      return;
    }
    const list = this.purchaseHistoryService.getPurchases(Number(clienteId));
    this.pedidos.set(list);
    this.loading.set(false);
  }

  totalPedido(pedido: Pedido): number {
    return pedido.items.reduce((sum, i) => sum + i.articulo.precio * i.cantidad, 0);
  }
}

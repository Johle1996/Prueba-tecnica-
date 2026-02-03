import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Articulo } from '../interfaces';
import type { CarritoItem } from './carrito.service';

export interface PedidoItem {
  articulo: Articulo;
  cantidad: number;
}

export interface Pedido {
  id: string;
  date: string;
  items: PedidoItem[];
}

const STORAGE_PREFIX = 'purchase-history-';

@Injectable({
  providedIn: 'root'
})
export class PurchaseHistoryService {
  private platformId = inject(PLATFORM_ID);

  getPurchases(clienteId: number): Pedido[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + clienteId);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Pedido[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  addPurchase(clienteId: number, items: CarritoItem[]): void {
    if (!isPlatformBrowser(this.platformId) || items.length === 0) return;
    const pedido: Pedido = {
      id: `pedido-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      date: new Date().toISOString(),
      items: items.map((i) => ({ articulo: i.articulo, cantidad: i.cantidad }))
    };
    const list = this.getPurchases(clienteId);
    list.unshift(pedido);
    localStorage.setItem(STORAGE_PREFIX + clienteId, JSON.stringify(list));
  }
}

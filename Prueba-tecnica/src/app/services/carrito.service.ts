import { Injectable, signal, computed } from '@angular/core';
import { Observable, tap, map, throwError, switchMap, forkJoin, of, catchError } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AuthService } from './auth.service';
import type { Articulo } from '../interfaces';

export interface CarritoItem {
  articulo: Articulo;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  private items = signal<CarritoItem[]>([]);

  readonly carrito = this.items.asReadonly();
  readonly totalItems = computed(() =>
    this.items().reduce((sum, i) => sum + i.cantidad, 0)
  );
  readonly totalPrecio = computed(() => this.items().reduce((sum, i) => sum + i.articulo.precio * i.cantidad, 0));

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  addToCartApi(articulo: Articulo, cantidad = 1): Observable<void> {
    const cliente = this.authService.getCurrentCliente();
    if (!cliente) {
      return throwError(() => new Error('No hay cliente autenticado'));
    }
    const articuloId = articulo.id != null && !Number.isNaN(Number(articulo.id)) ? Number(articulo.id) : 0;
    if (articuloId <= 0) {
      return throwError(() => new Error('Artículo sin ID válido'));
    }

    const body = {
      clienteId: cliente.id,
      articuloId,
      ArticuloId: articuloId,
      cantidad
    };
    return this.api.post<unknown>(`Carrito/add`, body).pipe(
      map(() => undefined),
      tap(() => this.add(articulo, cantidad))
    );
  }

  add(articulo: Articulo, cantidad = 1): void {
    const current = this.items();
    const idx = current.findIndex((i) => i.articulo.id === articulo.id);
    if (idx >= 0) {
      const copy = [...current];
      copy[idx] = { ...copy[idx], cantidad: copy[idx].cantidad + cantidad };
      this.items.set(copy);
    } else {
      this.items.set([...current, { articulo, cantidad }]);
    }
  }

  remove(articuloId: number): void {
    this.items.set(this.items().filter((i) => i.articulo.id !== articuloId));
  }

  setCantidad(articuloId: number, cantidad: number): void {
    if (cantidad < 1) {
      this.remove(articuloId);
      return;
    }
    const current = this.items();
    const idx = current.findIndex((i) => i.articulo.id === articuloId);
    if (idx < 0) return;
    const copy = [...current];
    copy[idx] = { ...copy[idx], cantidad };
    this.items.set(copy);
  }

  clear(): void {
    this.items.set([]);
  }

 
  comprar(): Observable<void> {
    const cliente = this.authService.getCurrentCliente();
    if (!cliente) {
      return throwError(() => new Error('No hay cliente autenticado'));
    }
    const items = this.items().filter(
      (i) => i.articulo.id != null && !Number.isNaN(Number(i.articulo.id)) && Number(i.articulo.id) > 0
    );
    if (items.length === 0) {
      this.clear();
      return throwError(() => new Error('No hay ítems válidos en el carrito'));
    }

    const clienteId = cliente.id;
    const addBodies = items
      .map((i) => {
        const art = i.articulo as Articulo & { articuloId?: number; ArticuloId?: number };
        const articuloId =
          Number(i.articulo.id) ||
          Number(art.articuloId) ||
          Number(art.ArticuloId) ||
          0;
        if (articuloId <= 0) return null;
        return { clienteId, articuloId, ArticuloId: articuloId, cantidad: i.cantidad };
      })
      .filter((b): b is { clienteId: number; articuloId: number; ArticuloId: number; cantidad: number } => b !== null);

    if (addBodies.length === 0) {
      this.clear();
      return throwError(() => new Error('No hay ítems con ID de artículo válido. Quita los ítems del carrito, vuelve a la tienda y añádelos de nuevo.'));
    }

    return this.api.delete<unknown>('Carrito/clear').pipe(
      catchError((err) => {
        if (err?.status === 404) return of(undefined);
        throw err;
      }),
      switchMap(() =>
        forkJoin(
          addBodies.map((body) => this.api.post<unknown>('Carrito/add', body))
        )
      ),
      switchMap(() =>
        this.api.post<unknown>('Carrito/comprar', {}).pipe(
          catchError((err) => {
            if (err?.status === 404) {
              return this.api.post<unknown>('Carrito/Comprar', {});
            }
            throw err;
          })
        )
      ),
      map(() => undefined),
      tap(() => this.clear())
    );
  }
}

import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../core/api.service';
import type { Articulo, ArticuloApiResponse } from '../interfaces';

function toNumber(v: string | number | undefined | null): number {
  if (v === undefined || v === null) return 0;
  if (typeof v === 'number') return Number.isNaN(v) ? 0 : v;
  const n = parseFloat(String(v));
  return Number.isNaN(n) ? 0 : n;
}

function mapApiToArticulo(item: ArticuloApiResponse | Record<string, unknown>): Articulo {
  const r = item as Record<string, unknown>;
  const raw =
    (r['articulo'] != null || r['Articulo'] != null
      ? (r['articulo'] ?? r['Articulo']) as Record<string, unknown>
      : r) as Record<string, unknown>;
  const idRaw =
    raw['articuloId'] ??
    raw['ArticuloId'] ??
    raw['Articulold'] ??
    raw['id'] ??
    raw['Id'];
  const id = idRaw == null ? 0 : typeof idRaw === 'string' ? parseInt(idRaw, 10) : Number(idRaw);
  const numId = Number.isNaN(id) ? 0 : id;
  return {
    id: numId,
    codigo: (raw['codigo'] ?? raw['Codigo'] ?? '') as string,
    descripcion: (raw['descripcion'] ?? raw['Descripcion'] ?? '') as string,
    precio: toNumber((raw['precio'] ?? raw['Precio']) as string | number | undefined),
    imagen: (raw['image'] ?? raw['imagen'] ?? raw['Image'] ?? null) as string | null,
    stock: toNumber((raw['stock'] ?? raw['Stock']) as string | number | undefined)
  };
}

@Injectable({
  providedIn: 'root'
})
export class ArticuloService {
  private endpoint = 'Articulo';

  constructor(private api: ApiService) {}

  getAll(): Observable<Articulo[]> {
    return this.api
      .get<ArticuloApiResponse[]>(this.endpoint)
      .pipe(map((list) => (list ?? []).map(mapApiToArticulo)));
  }

  getById(id: number): Observable<Articulo> {
    return this.api
      .get<ArticuloApiResponse>(`${this.endpoint}/${id}`)
      .pipe(map(mapApiToArticulo));
  }

  getByTienda(tiendaId: number): Observable<Articulo[]> {
    return this.api
      .get<ArticuloApiResponse[]>(`${this.endpoint}/tienda/${tiendaId}`)
      .pipe(map((list) => (list ?? []).map(mapApiToArticulo)));
  }

  create(tiendaId: number, data: { codigo: string; descripcion: string; precio: number; image: string | null; stock: number }): Observable<Articulo> {
    const body = { ...data, tiendaId };
    return this.api
      .post<ArticuloApiResponse | null>(this.endpoint, body)
      .pipe(
        map((res) => {
          if (res) return mapApiToArticulo(res);
          return {
            id: 0,
            codigo: data.codigo,
            descripcion: data.descripcion,
            precio: data.precio,
            imagen: data.image,
            stock: data.stock
          };
        })
      );
  }

  update(
    id: number,
    data: { codigo: string; descripcion: string; precio: number; imagen: string | null; stock: number }
  ): Observable<Articulo> {
    return this.api
      .put<ArticuloApiResponse | null>(`${this.endpoint}/${id}`, data)
      .pipe(
        map((res) => {
          if (res) return mapApiToArticulo(res);
          return {
            id,
            codigo: data.codigo,
            descripcion: data.descripcion,
            precio: data.precio,
            imagen: data.imagen,
            stock: data.stock
          };
        })
      );
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}

import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../core/api.service';
import type { Tienda, TiendaApiResponse } from '../interfaces';

function mapApiToTienda(item: TiendaApiResponse): Tienda {
  return {
    id: item.tiendaId,
    sucursal: item.sucursal,
    direccion: item.direccion
  };
}

@Injectable({
  providedIn: 'root'
})
export class TiendaService {
  private endpoint = 'Tienda';

  constructor(private api: ApiService) {}

  getAll(): Observable<Tienda[]> {
    return this.api
      .get<TiendaApiResponse[]>(this.endpoint)
      .pipe(map((list) => (list ?? []).map(mapApiToTienda)));
  }

  getById(id: number): Observable<Tienda> {
    return this.api
      .get<TiendaApiResponse>(`${this.endpoint}/${id}`)
      .pipe(map(mapApiToTienda));
  }

  update(id: number, data: { sucursal: string; direccion: string }): Observable<Tienda> {
    return this.api
      .put<TiendaApiResponse | null>(`${this.endpoint}/${id}`, data)
      .pipe(
        map((res) => {
          if (res) return mapApiToTienda(res);
          return { id, sucursal: data.sucursal, direccion: data.direccion };
        })
      );
  }

  create(data: { sucursal: string; direccion: string }): Observable<Tienda> {
    return this.api
      .post<TiendaApiResponse>(this.endpoint, data)
      .pipe(map(mapApiToTienda));
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}

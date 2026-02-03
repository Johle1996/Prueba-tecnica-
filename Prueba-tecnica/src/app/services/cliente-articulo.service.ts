import { Injectable } from '@angular/core';
import { Observable, forkJoin, catchError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../core/api.service';
import type { ClienteArticulo, ClienteArticuloCreate } from '../interfaces';

@Injectable({
  providedIn: 'root'
})
export class ClienteArticuloService {
  private endpoint = 'ClienteArticulo';

  constructor(private api: ApiService) {}

  getByCliente(clienteId: number): Observable<ClienteArticulo[]> {
    return this.api.get<ClienteArticulo[]>(`${this.endpoint}/cliente/${clienteId}`);
  }

  create(dto: ClienteArticuloCreate): Observable<ClienteArticulo> {
    return this.api.post<ClienteArticulo>(this.endpoint, dto);
  }

  createMany(items: ClienteArticuloCreate[]): Observable<ClienteArticulo[]> {
    return this.api.post<ClienteArticulo[]>(`${this.endpoint}/bulk`, items).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err?.status === 404 && items.length > 0) {
          return forkJoin(items.map((dto) => this.create(dto)));
        }
        throw err;
      })
    );
  }
}

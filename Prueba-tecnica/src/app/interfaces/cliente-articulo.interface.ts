import type { Articulo } from './articulo.interface';
import type { Cliente } from './cliente.interface';

export interface ClienteArticulo {
  id?: number;
  clienteId: number;
  articuloId: number;
  fecha: string;
  cantidad?: number;
  articulo?: Articulo;
  cliente?: Cliente;
}

export interface ClienteArticuloCreate {
  clienteId: number;
  articuloId: number;
  cantidad?: number;
}

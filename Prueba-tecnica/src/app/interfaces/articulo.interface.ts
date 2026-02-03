import type { Tienda } from './tienda.interface';

export interface Articulo {
  id: number;
  codigo: string;
  descripcion: string;
  precio: number;
  imagen: string | null;
  stock: number;
}

export interface ArticuloApiResponse {
  articuloId: string | number;
  codigo: string;
  descripcion: string;
  precio: string | number;
  image: string | null;
  stock: string | number;
}

export interface ArticuloTienda {
  id?: number;
  articuloId: number;
  tiendaId: number;
  fecha: string;
  articulo?: Articulo;
  tienda?: Tienda;
}

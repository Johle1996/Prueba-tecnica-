import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ArticuloService } from '../../services/articulo.service';
import { CarritoService } from '../../services/carrito.service';
import { TiendaService } from '../../services/tienda.service';
import type { Articulo, Tienda } from '../../interfaces';

@Component({
  selector: 'app-articulos',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './articulos.component.html',
  styleUrl: './articulos.component.css'
})
export class ArticulosComponent implements OnInit {
  tiendaId = signal<number | null>(null);
  tienda = signal<Tienda | null>(null);
  articulos = signal<Articulo[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  cartMessage = signal<string | null>(null);
  addingId = signal<number | null>(null);
  editingId = signal<number | null>(null);
  deletingId = signal<number | null>(null);
  showNewForm = signal(false);

  editCodigo = '';
  editDescripcion = '';
  editPrecio = 0;
  editImagen = '';
  editStock = 0;

  newCodigo = '';
  newDescripcion = '';
  newPrecio = 0;
  newImagen = '';
  newStock = 0;

  constructor(
    private route: ActivatedRoute,
    private articuloService: ArticuloService,
    private tiendaService: TiendaService,
    private carritoService: CarritoService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const numId = id ? parseInt(id, 10) : null;
    if (!numId) {
      this.error.set('Tienda no válida.');
      this.loading.set(false);
      return;
    }
    this.tiendaId.set(numId);

    this.tiendaService.getById(numId).subscribe({
      next: (t: Tienda) => this.tienda.set(t),
      error: () => {}
    });

    this.loadArticulos(numId);
  }

  loadArticulos(tiendaId: number): void {
    this.articuloService.getByTienda(tiendaId).subscribe({
      next: (data: Articulo[]) => {
        this.articulos.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudieron cargar los artículos.');
      }
    });
  }

  addToCart(articulo: Articulo): void {
    this.cartMessage.set(null);
    this.addingId.set(articulo.id);
    this.carritoService.addToCartApi(articulo, 1).subscribe({
      next: () => {
        this.addingId.set(null);
        this.cartMessage.set('Agregado al carrito');
        setTimeout(() => this.cartMessage.set(null), 2000);
      },
      error: (err) => {
        this.addingId.set(null);
        const status = err?.status;
        const msg = err?.error?.title ?? err?.error?.message ?? err?.error ?? err?.message;
        if (status === 401) {
          this.cartMessage.set('Debes iniciar sesión para agregar al carrito.');
        } else {
          this.cartMessage.set(typeof msg === 'string' ? msg : 'No se pudo agregar al carrito.');
        }
      }
    });
  }

  inCart(articuloId: number): boolean {
    return this.carritoService.carrito().some((i) => i.articulo.id === articuloId);
  }

  startEdit(a: Articulo): void {
    this.editingId.set(a.id);
    this.editCodigo = a.codigo;
    this.editDescripcion = a.descripcion;
    this.editPrecio = a.precio;
    this.editImagen = a.imagen ?? '';
    this.editStock = a.stock;
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id: number): void {
    this.articuloService
      .update(id, {
        codigo: this.editCodigo,
        descripcion: this.editDescripcion,
        precio: this.editPrecio,
        imagen: this.editImagen || null,
        stock: this.editStock
      })
      .subscribe({
        next: (updated) => {
          this.articulos.update((list) => list.map((a) => (a.id === id ? updated : a)));
          this.editingId.set(null);
        },
        error: (err) => {
          const msg = err?.error?.message ?? err?.error ?? err?.message;
          this.error.set(typeof msg === 'string' ? msg : 'No se pudo actualizar el artículo.');
        }
      });
  }

  deleteArticulo(a: Articulo): void {
    if (!confirm(`¿Eliminar el artículo "${a.descripcion}"?`)) return;
    this.deletingId.set(a.id);
    this.articuloService.delete(a.id).subscribe({
      next: () => {
        this.articulos.update((list) => list.filter((x) => x.id !== a.id));
        this.deletingId.set(null);
      },
      error: (err) => {
        this.deletingId.set(null);
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudo eliminar el artículo.');
      }
    });
  }

  openNewArticulo(): void {
    this.showNewForm.set(true);
    this.newCodigo = '';
    this.newDescripcion = '';
    this.newPrecio = 0;
    this.newImagen = '';
    this.newStock = 0;
  }

  cancelNewArticulo(): void {
    this.showNewForm.set(false);
  }

  saveNewArticulo(): void {
    const tid = this.tiendaId();
    if (tid == null) return;
    this.articuloService
      .create(tid, {
        codigo: this.newCodigo,
        descripcion: this.newDescripcion,
        precio: this.newPrecio,
        image: this.newImagen || null,
        stock: this.newStock
      })
      .subscribe({
        next: (created) => {
          this.articulos.update((list) => [...list, created]);
          this.showNewForm.set(false);
        },
        error: (err) => {
          const msg = err?.error?.message ?? err?.error ?? err?.message;
          this.error.set(typeof msg === 'string' ? msg : 'No se pudo crear el artículo.');
        }
      });
  }
}

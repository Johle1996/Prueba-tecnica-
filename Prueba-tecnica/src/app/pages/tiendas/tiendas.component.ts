import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TiendaService } from '../../services/tienda.service';
import type { Tienda } from '../../interfaces';

@Component({
  selector: 'app-tiendas',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './tiendas.component.html',
  styleUrl: './tiendas.component.css'
})
export class TiendasComponent implements OnInit {
  tiendas = signal<Tienda[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  editSucursal = '';
  editDireccion = '';
  deletingId = signal<number | null>(null);
  showAddForm = signal(false);
  newSucursal = '';
  newDireccion = '';
  adding = signal(false);

  constructor(private tiendaService: TiendaService) {}

  ngOnInit(): void {
    this.loadTiendas();
  }

  loadTiendas(): void {
    this.tiendaService.getAll().subscribe({
      next: (data: Tienda[]) => {
        this.tiendas.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudieron cargar las tiendas.');
      }
    });
  }

  startEdit(t: Tienda): void {
    this.editingId.set(t.id);
    this.editSucursal = t.sucursal;
    this.editDireccion = t.direccion;
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id: number): void {
    this.tiendaService.update(id, { sucursal: this.editSucursal, direccion: this.editDireccion }).subscribe({
      next: (updated) => {
        this.tiendas.update((list) => list.map((t) => (t.id === id ? updated : t)));
        this.editingId.set(null);
      },
      error: (err) => {
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudo actualizar la tienda.');
      }
    });
  }

  deleteTienda(t: Tienda): void {
    if (!confirm(`¿Eliminar la tienda "${t.sucursal}"?`)) return;
    this.deletingId.set(t.id);
    this.tiendaService.delete(t.id).subscribe({
      next: () => {
        this.tiendas.update((list) => list.filter((x) => x.id !== t.id));
        this.deletingId.set(null);
      },
      error: (err) => {
        this.deletingId.set(null);
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudo eliminar la tienda.');
      }
    });
  }

  openAddForm(): void {
    this.showAddForm.set(true);
    this.newSucursal = '';
    this.newDireccion = '';
    this.error.set(null);
  }

  cancelAdd(): void {
    this.showAddForm.set(false);
  }

  submitAdd(): void {
    const sucursal = this.newSucursal.trim();
    const direccion = this.newDireccion.trim();
    if (!sucursal) return;
    this.adding.set(true);
    this.error.set(null);
    this.tiendaService.create({ sucursal, direccion }).subscribe({
      next: (created) => {
        this.tiendas.update((list) => [...list, created]);
        this.showAddForm.set(false);
        this.newSucursal = '';
        this.newDireccion = '';
        this.adding.set(false);
      },
      error: (err) => {
        this.adding.set(false);
        const msg = err?.error?.message ?? err?.error ?? err?.message;
        this.error.set(typeof msg === 'string' ? msg : 'No se pudo crear la tienda.');
      }
    });
  }
}

import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { LayoutComponent } from './layout/layout.component';
import { TiendasComponent } from './pages/tiendas/tiendas.component';
import { ArticulosComponent } from './pages/articulos/articulos.component';
import { CarritoComponent } from './pages/carrito/carrito.component';
import { MisComprasComponent } from './pages/mis-compras/mis-compras.component';
import { ResumenCompraComponent } from './pages/resumen-compra/resumen-compra.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/tiendas', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'tiendas', component: TiendasComponent },
      { path: 'tiendas/:id/articulos', component: ArticulosComponent },
      { path: 'carrito', component: CarritoComponent },
      { path: 'resumen-compra', component: ResumenCompraComponent },
      { path: 'mis-compras', component: MisComprasComponent }
    ]
  },
  { path: '**', redirectTo: '/tiendas' }
];

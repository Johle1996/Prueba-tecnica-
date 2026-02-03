import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: 'tiendas', renderMode: RenderMode.Prerender },
  { path: 'tiendas/:id/articulos', renderMode: RenderMode.Server },
  { path: 'carrito', renderMode: RenderMode.Prerender },
  { path: 'mis-compras', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Prerender }
];

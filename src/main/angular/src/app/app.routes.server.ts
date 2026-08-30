import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Dynamic routes - render on the server at request time
  {
    path: 'product/:id',
    renderMode: RenderMode.Server
  },
  // All other routes - prerender at build time
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];

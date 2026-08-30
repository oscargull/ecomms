import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Public pages: prerender at build time
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'browse', renderMode: RenderMode.Prerender },
  { path: 'stats', renderMode: RenderMode.Prerender },
  { path: 'map', renderMode: RenderMode.Prerender },

  // Dynamic public route - render on the server at request time
  {
    path: 'product/:id',
    renderMode: RenderMode.Server
  },

  // Everything else (all authenticated + guest-only routes) is CSR-only.
  // The JWT lives in localStorage, which the server cannot read, so running
  // authGuard/guestGuard server-side always redirects: prerendering used to
  // emit /home as a meta-refresh redirect to /login.
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];


export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  inlineCriticalCss: true,
  baseHref: '/',
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "route": "/"
  },
  {
    "renderMode": 2,
    "route": "/browse"
  },
  {
    "renderMode": 0,
    "route": "/product/*"
  },
  {
    "renderMode": 2,
    "route": "/stats"
  },
  {
    "renderMode": 2,
    "route": "/map"
  },
  {
    "renderMode": 1,
    "route": "/login"
  },
  {
    "renderMode": 1,
    "route": "/register"
  },
  {
    "renderMode": 1,
    "route": "/home"
  },
  {
    "renderMode": 1,
    "route": "/cart"
  },
  {
    "renderMode": 1,
    "route": "/checkout"
  },
  {
    "renderMode": 1,
    "route": "/orders"
  },
  {
    "renderMode": 1,
    "route": "/favorites"
  },
  {
    "renderMode": 1,
    "route": "/my-store"
  },
  {
    "renderMode": 1,
    "route": "/inventory"
  },
  {
    "renderMode": 1,
    "route": "/orders-incoming"
  },
  {
    "renderMode": 1,
    "route": "/customers"
  },
  {
    "renderMode": 1,
    "route": "/analytics"
  },
  {
    "renderMode": 1,
    "route": "/settings"
  },
  {
    "renderMode": 1,
    "route": "/suppliers"
  },
  {
    "renderMode": 1,
    "route": "/help"
  },
  {
    "renderMode": 1,
    "route": "/admin"
  },
  {
    "renderMode": 1,
    "redirectTo": "/",
    "route": "/**"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 8275, hash: '235b791595ef9c733548d062e86e0323c587ad94b8c5fe0cdb164e9e8b83a3a7', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 1477, hash: 'ef6720e6df084d1b7dc1580f455cdcaacb20068cf4eacfba06e6ee23e665bd91', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 20743, hash: 'd8fcbba36ba4e50a409d8aae0d6fe57746a9bffb75b962f45b091d0186122227', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 16074, hash: '5f2cab895e022d3708b1e02514e4a5794d363edfb98e87aa7981032478e73edb', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'map/index.html': {size: 13131, hash: '2ac1ee208cad87e7e2d8f7ae42be1243b6842b75967560cd98870682ddeda814', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'index.html': {size: 18187, hash: 'd9780e14782c2f533a88278bdad9e86d78d6488526195e29ab7963785556c24e', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'styles-64Q42INR.css': {size: 49947, hash: 'E3I4ky/sDL4', text: () => import('./assets-chunks/styles-64Q42INR_css.mjs').then(m => m.default)}
  },
};

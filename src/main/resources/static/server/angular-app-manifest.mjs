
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
    "renderMode": 2,
    "route": "/login"
  },
  {
    "renderMode": 2,
    "route": "/register"
  },
  {
    "renderMode": 2,
    "route": "/home"
  },
  {
    "renderMode": 2,
    "route": "/cart"
  },
  {
    "renderMode": 2,
    "route": "/checkout"
  },
  {
    "renderMode": 2,
    "route": "/orders"
  },
  {
    "renderMode": 2,
    "route": "/favorites"
  },
  {
    "renderMode": 2,
    "route": "/my-store"
  },
  {
    "renderMode": 2,
    "route": "/inventory"
  },
  {
    "renderMode": 2,
    "route": "/orders-incoming"
  },
  {
    "renderMode": 2,
    "route": "/customers"
  },
  {
    "renderMode": 2,
    "route": "/analytics"
  },
  {
    "renderMode": 2,
    "route": "/admin"
  },
  {
    "renderMode": 2,
    "redirectTo": "/",
    "route": "/**"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 29565, hash: '9af3e347c2c02aebc3d5ca652481718f007c8f15a2bebd5a9a724409fa567823', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 17203, hash: '5b560e6ad1d097cb07972886137bf3f3ffa428f0be8f34179628160162f767ca', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'map/index.html': {size: 31287, hash: '09f11f8bde53c53d4df421f0ca52ffb87b677ae01f92138d78a18189d6b35f0e', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 32675, hash: '136fdbaf1fe4b4bdaf7fec2c2a9754cb7d272babbcaf8da6873fe591f31d6fe9', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'index.html': {size: 31222, hash: 'de155e30976e7835558275c4c6616b847e2f77641e77f87f47184e438b91859d', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 32688, hash: '703a9221436f929ae1a3d76233536de03b9d8db4b12c3440200e309678dca4b7', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'styles-3DRVHIJ4.css': {size: 31293, hash: 'zHr/CvwxBjY', text: () => import('./assets-chunks/styles-3DRVHIJ4_css.mjs').then(m => m.default)}
  },
};

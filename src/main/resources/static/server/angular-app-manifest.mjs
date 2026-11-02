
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
    "route": "/admin/entregas"
  },
  {
    "renderMode": 1,
    "redirectTo": "/",
    "route": "/**"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 13596, hash: '6d24fd9327e17410a9d186ad2192e9316eb6ccf37e5dec00508e21c8082b255b', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 1477, hash: 'a632b1880b5d911d4ccff47de60d6bab6ac2087f20e3b4b251cc1f66c24df878', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'map/index.html': {size: 18771, hash: 'bfad7c05aaa51780fba010036135cfdcbc5a008b7fea8a4e9a3c9d47f8d3a698', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'index.html': {size: 28097, hash: 'd49b2f7ee1f204503a20de610a6a62e143730916d7737607d2b4fe04c2a1df43', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 26383, hash: '3cc64373191470d1b84f79c0e4307b3896d29d8b561ee4e898b92d3a8dadfb0c', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 21714, hash: 'e4eaa48f086a8fd84a291b515456d1bf7ca23bbf4cf25689cfd3dc89790fee2f', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'styles-XBWDNDVK.css': {size: 90831, hash: 'k4/uRv55fk8', text: () => import('./assets-chunks/styles-XBWDNDVK_css.mjs').then(m => m.default)}
  },
};

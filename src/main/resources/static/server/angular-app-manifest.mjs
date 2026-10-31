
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
    'index.csr.html': {size: 9553, hash: '013ffaad81eaba0cc9b75556ba2eea7aa37566b7973b65c23237cf61ba75a9d9', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 1477, hash: 'cac2d0ddc80c00eefc3fe679d6b1f5ad3d4d3f1a656812dd220d83e177ba94c1', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 17412, hash: '85d34d26a23ca35377f868126dc0fe400cd708f1f15c17eb35a6707bd8652b0b', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'index.html': {size: 19525, hash: '9270c40d2383d7633606ddd164543e4d2a1071d29f03aa7210a7aead01dfaf60', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'map/index.html': {size: 14469, hash: 'c9eb4877ab0089784a5561591b08832278954d41effafdf44a0142882fdafe65', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 22081, hash: 'c792261f97c92a1823d9b55cb12c8af001a9ec062d420135610c3dd2ada03628', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'styles-M25OWKDL.css': {size: 54301, hash: '8+QzClrVLtQ', text: () => import('./assets-chunks/styles-M25OWKDL_css.mjs').then(m => m.default)}
  },
};

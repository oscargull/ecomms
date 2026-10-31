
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
    'index.csr.html': {size: 13596, hash: '8224790a0dde1fd8282eabbe6a1c4a3ebb37ff65718237a829ae0d38134ace7c', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 1477, hash: '350fcd65cc9ed4aa0b932faca263d81e3e928c51c85416b1fe3e2f446858c7c3', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'index.html': {size: 28097, hash: '6bee005f6e07564d3a94a354fc4c3941f79ee04ed633a02372fd7caa2d2dfc2d', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 26383, hash: 'f5c3d871e0c9c90a07991f60d75dc2c8c0b8795c9df2181acb4931bdbf4e9ac1', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'map/index.html': {size: 18771, hash: 'd5b831b5632f1ee5c3675f26d3a72dc296cf023531efbd4ac8dfd4abdb62639c', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 21714, hash: '5380a6c09740c7e77fc0449960c4e8f468c3e3d7dfd2f0e27fdd5924e59a8b68', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'styles-34NPUZAG.css': {size: 90556, hash: '3buOz+NoEyc', text: () => import('./assets-chunks/styles-34NPUZAG_css.mjs').then(m => m.default)}
  },
};

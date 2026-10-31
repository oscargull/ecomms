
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
    'index.csr.html': {size: 13571, hash: 'f85d19570b834de314227da6a4577c115666acd4659bc6f75326b841847a47b5', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 1477, hash: 'b0450e70635052959b2ae104c347060a5f844fc4a8c90d8be58211b74185eff7', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 26357, hash: '15671f52bae2403975597583006614f2fc2c4d1b349d542885e62b9f5f3f7539', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'index.html': {size: 28071, hash: 'fada964e44b70c1817664b0c539dfcc7f441d1c6b48dc263e4c1d4953cc166d3', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 21688, hash: 'fc378de8bd5ccf25df1df30311ee09e7b61849ab1d1a6a15b92e592790afa15a', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'map/index.html': {size: 18745, hash: 'c2b83ff9af26fb231e1fad52cd8a0578900842d6e1daf1ac3bf278d39a146b36', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'styles-472MAAOZ.css': {size: 89733, hash: 'NlmFPzRhK90', text: () => import('./assets-chunks/styles-472MAAOZ_css.mjs').then(m => m.default)}
  },
};

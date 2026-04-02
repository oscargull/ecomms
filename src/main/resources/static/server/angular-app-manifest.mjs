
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
    'index.csr.html': {size: 2197, hash: '98739d4fbed2804ba928816da18d35d53658bd71be72e73f597e9326b6d09a13', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 945, hash: '699003773fd30d8addc354735bfd51ad0450fdc9b463cb68ff4d1b828e6ecd65', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'index.html': {size: 3998, hash: '323c99070e91de13819a7c0ec8a16c43a200a50c99922175cbfac356da0bccaf', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'map/index.html': {size: 3603, hash: 'b32ddf245e16bfb6df684346046204c82f110104889e631104395dabf44cde7d', text: () => import('./assets-chunks/map_index_html.mjs').then(m => m.default)},
    'stats/index.html': {size: 5004, hash: '35c5c7142258898bf9a45b4b247a8ae29e59ebccfc0cde112d0f3ff612a525fa', text: () => import('./assets-chunks/stats_index_html.mjs').then(m => m.default)},
    'login/index.html': {size: 4486, hash: '5d69b556181ad2c76e27516e2473072ad36c036ee6970e1ff2384b2a37b5627a', text: () => import('./assets-chunks/login_index_html.mjs').then(m => m.default)},
    'browse/index.html': {size: 4991, hash: '0aa1a1e8c895d7d1d40397d5890f00e9630b8f1f0d9026a88200e36d686e274e', text: () => import('./assets-chunks/browse_index_html.mjs').then(m => m.default)},
    'register/index.html': {size: 4500, hash: 'a6442c537fa027c1eab4b364d8edd4b1615f05b4deb8328c20c835e0b5f4e0c5', text: () => import('./assets-chunks/register_index_html.mjs').then(m => m.default)},
    'styles-6XUOSJ54.css': {size: 16498, hash: 'tzbcbh3YTtc', text: () => import('./assets-chunks/styles-6XUOSJ54_css.mjs').then(m => m.default)}
  },
};

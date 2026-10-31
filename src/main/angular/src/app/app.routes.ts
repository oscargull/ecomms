import { Routes } from '@angular/router';
import { isDevMode } from '@angular/core';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';
import { storeGuard } from './core/guards/store.guard';

// Layouts
import { GuestLayoutComponent } from './layouts/guest-layout/guest-layout.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';

// Pages
import { WelcomePage } from './features/welcome/welcome.page';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { BrowseComponent } from './features/marketplace/browse/browse.component';
import { ProductDetailComponent } from './features/marketplace/product-detail/product-detail.component';
import { CartComponent } from './features/marketplace/cart/cart.component';
import { CheckoutComponent } from './features/marketplace/checkout/checkout.component';
import { MyOrdersComponent } from './features/marketplace/my-orders/my-orders.component';
import { FavoritesComponent } from './features/marketplace/favorites/favorites.component';
import { MyStoreComponent } from './features/store/my-store/my-store.component';
import { InventoryComponent } from './features/store/inventory/inventory.component';
import { OrdersIncomingComponent } from './features/store/orders-incoming/orders-incoming.component';
import { CustomersComponent } from './features/store/customers/customers.component';
import { AnalyticsComponent } from './features/store/analytics/analytics.component';
import { AdminDashboardComponent } from './features/admin/dashboard/dashboard.component';
import { AdminEntregasComponent } from './features/admin/entregas/entregas.component';
import { StatsPageComponent } from './features/public-stats/stats-page/stats-page.component';
import { MainMapComponent } from './features/map/components/main-map.component';
import { UiShowcasePage } from './features/ui-showcase/ui-showcase.page';
import { SettingsComponent } from './features/settings/settings.component';
import { SuppliersComponent } from './features/suppliers/suppliers.component';
import { HelpComponent } from './features/help/help.component';

const productionRoutes: Routes = [
  // Redirect unknown routes to home
  { path: '**', redirectTo: '' }
];

const developmentRoutes: Routes = [
  { path: 'ui', component: UiShowcasePage },
  ...productionRoutes,
];

export const routes: Routes = [
  // Public routes (guest layout) — accessible to everyone
  {
    path: '',
    component: GuestLayoutComponent,
    children: [
      { path: '', component: WelcomePage },
      { path: 'browse', component: BrowseComponent },
      { path: 'product/:id', component: ProductDetailComponent },
      { path: 'stats', component: StatsPageComponent },
      { path: 'map', component: MainMapComponent },
    ]
  },

  // Auth routes (minimal layout) — only for guests
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
    ]
  },

  // Authenticated routes (main layout with sidebar)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'home', component: HomeComponent },

      // Marketplace
      { path: 'cart', component: CartComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: 'orders', component: MyOrdersComponent },
      { path: 'favorites', component: FavoritesComponent },

      // Store management
      { path: 'my-store', component: MyStoreComponent },
      { path: 'inventory', component: InventoryComponent, canActivate: [storeGuard] },
      { path: 'orders-incoming', component: OrdersIncomingComponent, canActivate: [storeGuard] },
      { path: 'customers', component: CustomersComponent, canActivate: [storeGuard] },
      { path: 'analytics', component: AnalyticsComponent, canActivate: [storeGuard] },
      { path: 'settings', component: SettingsComponent },
      { path: 'suppliers', component: SuppliersComponent },
      { path: 'help', component: HelpComponent },

      // Admin only
      { path: 'admin', component: AdminDashboardComponent, canActivate: [adminGuard] },
      { path: 'admin/entregas', component: AdminEntregasComponent, canActivate: [adminGuard] },
    ]
  },

  ...(isDevMode() ? developmentRoutes : productionRoutes)
];

import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  productId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagenUrl?: string;
}

/**
 * Cart service with signals for shopping cart state
 * Persists to localStorage
 */
@Injectable({
  providedIn: 'root'
})
export class CartService {
  // State
  readonly items = signal<CartItem[]>([]);
  readonly itemCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.cantidad, 0)
  );
  readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.precio * item.cantidad, 0)
  );

  constructor() {
    // Load from localStorage on init
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        this.items.set(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
  }

  private save(): void {
    localStorage.setItem('cart', JSON.stringify(this.items()));
  }

  addItem(item: Omit<CartItem, 'cantidad'>): void {
    const current = this.items();
    const existing = current.find((i) => i.productId === item.productId);

    if (existing) {
      this.items.update((items) =>
        items.map((i) =>
          i.productId === item.productId
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        )
      );
    } else {
      this.items.update((items) => [...items, { ...item, cantidad: 1 }]);
    }
    this.save();
  }

  removeItem(productId: string): void {
    this.items.update((items) => items.filter((i) => i.productId !== productId));
    this.save();
  }

  updateQuantity(productId: string, cantidad: number): void {
    if (cantidad <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.update((items) =>
      items.map((i) => (i.productId === productId ? { ...i, cantidad } : i))
    );
    this.save();
  }

  clearCart(): void {
    this.items.set([]);
    localStorage.removeItem('cart');
  }
}

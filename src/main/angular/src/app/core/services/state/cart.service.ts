import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl?: string;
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
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  constructor() {
    // Load from localStorage on init (browser only)
    if (!this.isBrowser) return;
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
    if (!this.isBrowser) return;
    localStorage.setItem('cart', JSON.stringify(this.items()));
  }

  addItem(item: Omit<CartItem, 'quantity'>): void {
    const current = this.items();
    const existing = current.find((i) => i.productId === item.productId);

    if (existing) {
      this.items.update((items) =>
        items.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      );
    } else {
      this.items.update((items) => [...items, { ...item, quantity: 1 }]);
    }
    this.save();
  }

  removeItem(productId: string): void {
    this.items.update((items) => items.filter((i) => i.productId !== productId));
    this.save();
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.update((items) =>
      items.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
    this.save();
  }

  clearCart(): void {
    this.items.set([]);
    if (this.isBrowser) {
      localStorage.removeItem('cart');
    }
  }
}

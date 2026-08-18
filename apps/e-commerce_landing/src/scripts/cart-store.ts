/**
 * Cart Store - Shopping Cart State Management
 * Vanilla TypeScript with localStorage persistence and reactive subscribers
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface CartState {
  items: CartItem[];
}

const STORAGE_KEY = 'ecommerce_cart';
const MAX_QUANTITY = 99;

class CartStore {
  private state: CartState;
  private subscribers: Set<() => void> = new Set();
  private useSessionFallback = false;

  constructor() {
    this.state = { items: [] };
    this.initFromStorage();
  }

  private initFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.items)) {
          this.state.items = parsed.items;
        }
      }
    } catch (e) {
      console.warn('localStorage not available, using session-only mode');
      this.useSessionFallback = true;
    }
  }

  private persistToStorage(): void {
    if (this.useSessionFallback) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to persist cart to localStorage');
    }
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback());
    // Also dispatch custom event for non-subscriber listeners
    window.dispatchEvent(new CustomEvent('cart-updated', { 
      detail: { 
        items: this.state.items,
        count: this.getCount(),
        total: this.getTotal()
      } 
    }));
  }

  addItem(product: Product): void {
    const existingItem = this.state.items.find(item => item.productId === product.id);
    
    if (existingItem) {
      // Increment quantity, respect max
      existingItem.quantity = Math.min(existingItem.quantity + 1, MAX_QUANTITY);
    } else {
      // Add new item
      this.state.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image
      });
    }
    
    this.persistToStorage();
    this.notifySubscribers();
  }

  removeItem(productId: string): void {
    this.state.items = this.state.items.filter(item => item.productId !== productId);
    this.persistToStorage();
    this.notifySubscribers();
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    const item = this.state.items.find(item => item.productId === productId);
    if (item) {
      item.quantity = Math.min(quantity, MAX_QUANTITY);
      this.persistToStorage();
      this.notifySubscribers();
    }
  }

  getItems(): CartItem[] {
    return [...this.state.items];
  }

  getTotal(): number {
    return this.state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getCount(): number {
    return this.state.items.reduce((count, item) => count + item.quantity, 0);
  }

  clear(): void {
    this.state.items = [];
    this.persistToStorage();
    this.notifySubscribers();
  }

  subscribe(callback: () => void): () => void {
    this.subscribers.add(callback);
    // Return cleanup function
    return () => {
      this.subscribers.delete(callback);
    };
  }
}

// Singleton instance
export const cartStore = new CartStore();

// Make it available globally for easy access from Astro
if (typeof window !== 'undefined') {
  (window as any).cartStore = cartStore;
}
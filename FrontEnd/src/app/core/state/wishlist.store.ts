import { Injectable, computed, inject, signal } from '@angular/core';
import { WishlistApi } from '../api/store/wishlist.api';
import { AuthService } from '../auth/auth.service';

/** Wishlist ids of the signed-in customer (empty for guests). Optimistic toggle with rollback. */
@Injectable({ providedIn: 'root' })
export class WishlistStore {
  private readonly api = inject(WishlistApi);
  private readonly auth = inject(AuthService);

  private readonly ids = signal<ReadonlySet<string>>(new Set());
  readonly count = computed(() => this.ids().size);
  /** reactive set of wishlisted product ids (cards read it directly, no per-render loops) */
  readonly idSet = this.ids.asReadonly();

  load(): void {
    if (!this.auth.isAuthenticated()) return this.ids.set(new Set());
    this.api.ids().subscribe({ next: (list) => this.ids.set(new Set(list)), error: () => undefined });
  }

  has(productId: string): boolean {
    return this.ids().has(productId);
  }

  /** Returns false when the visitor must sign in first. */
  toggle(productId: string): boolean {
    if (!this.auth.isAuthenticated()) return false;
    const had = this.has(productId);
    const next = new Set(this.ids());
    if (had) next.delete(productId);
    else next.add(productId);
    this.ids.set(next);
    (had ? this.api.remove(productId) : this.api.add(productId)).subscribe({
      error: () => {
        const rollback = new Set(this.ids());
        if (had) rollback.add(productId);
        else rollback.delete(productId);
        this.ids.set(rollback);
      },
    });
    return true;
  }
}

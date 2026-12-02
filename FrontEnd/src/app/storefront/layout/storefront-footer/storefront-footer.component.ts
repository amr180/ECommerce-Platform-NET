import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogApi } from '@core/api/store/catalog.api';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { ToastService } from '@shared/services/toast.service';
import { StarsComponent } from '@shared/ui';

@Component({
  selector: 'app-storefront-footer',
  imports: [RouterLink, StarsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './storefront-footer.component.css',
  template: `
    @if (config.config(); as c) {
      <footer class="footer">
        <!-- guarantees -->
        <div class="guarantees">
          @for (g of c.footer.guarantees; track g.title) {
            <div class="g-card">
              <span class="g-ico"><span class="material-symbols-outlined">{{ g.icon }}</span></span>
              <div class="g-text">
                <div class="g-title">{{ g.title }}</div>
                <div class="g-sub">{{ g.subtitle }}</div>
              </div>
            </div>
          }
        </div>

        <!-- main panel -->
        <div class="panel">
          <div class="panel-top">
            <div class="brand-block">
              <div class="brand">
                <span class="brand-icon"><span class="material-symbols-outlined">inventory_2</span></span>
                <span class="brand-name">{{ c.storeName }}</span>
              </div>
              <p class="desc">{{ c.footer.description }}</p>
              @if (c.footer.ratingSummary; as r) {
                <div class="rating">
                  <app-stars [value]="r.rating" [size]="18" />
                  <span>{{ r.text }}</span>
                </div>
              }
            </div>

            @if (c.footer.newsletter; as n) {
              <form class="newsletter" (submit)="$event.preventDefault(); subscribe(email.value); email.value = ''">
                <div class="n-title">{{ n.headline }}</div>
                <div class="n-desc">{{ n.description }}</div>
                <div class="n-row">
                  <input #email type="email" required placeholder="you@email.com" aria-label="Email address" />
                  <button type="submit" [disabled]="busy()">Join</button>
                </div>
                <div class="n-note">{{ n.note }}</div>
              </form>
            }
          </div>

          @if (c.footer.columns.length) {
            <div class="cols">
              @for (col of c.footer.columns; track col.title) {
                <div class="col">
                  <div class="col-title">{{ col.title }}</div>
                  @for (l of col.links; track l.label) {
                    <a [routerLink]="l.route" [queryParams]="l.queryParams" class="f-link">{{ l.label }}</a>
                  }
                </div>
              }
            </div>
          }
        </div>

        <!-- legal -->
        <div class="legal">
          <span>{{ c.footer.copyright }}</span>
          <div class="legal-links">
            @for (l of c.footer.legalLinks; track l.label) {
              <a [routerLink]="l.route" [queryParams]="l.queryParams" class="f-link small">{{ l.label }}</a>
            }
          </div>
        </div>
      </footer>
    }
  `,
})
export class StorefrontFooterComponent {
  protected readonly config = inject(StoreConfigService);
  private readonly catalog = inject(CatalogApi);
  private readonly toast = inject(ToastService);
  protected readonly busy = signal(false);

  protected subscribe(email: string): void {
    this.busy.set(true);
    this.catalog.subscribeNewsletter(email).subscribe({
      next: () => { this.busy.set(false); this.toast.success('You are on the list'); },
      error: (e) => { this.busy.set(false); this.toast.error('Could not subscribe', errorMessage(e)); },
    });
  }
}

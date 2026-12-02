import { Directive, ElementRef, HostListener, effect, inject, input } from '@angular/core';

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#e5eeff"/>' +
      '<path d="M36 78l16-20 12 14 8-10 12 16H36z" fill="#c5c6cd"/><circle cx="48" cy="46" r="7" fill="#c5c6cd"/></svg>',
  );

/**
 * `<img [appImg]="product.imageUrl" alt="…">` — shows a neutral inline placeholder when the API gives
 * no image (or the image fails to load). Keeps layouts stable without any bundled sample photos.
 */
@Directive({ selector: 'img[appImg]' })
export class ImgFallbackDirective {
  readonly appImg = input<string | null | undefined>();
  /** above-the-fold images (hero, main product photo) load eagerly; everything else is lazy */
  readonly priority = input(false, { transform: (v: unknown) => v === '' || v === true || v === 'true' });
  private readonly el = inject<ElementRef<HTMLImageElement>>(ElementRef);

  constructor() {
    const img = this.el.nativeElement;
    img.decoding = 'async';
    effect(() => {
      img.loading = this.priority() ? 'eager' : 'lazy';
      if (this.priority()) img.setAttribute('fetchpriority', 'high');
    });
    effect(() => {
      this.el.nativeElement.src = this.appImg() || PLACEHOLDER;
    });
  }

  @HostListener('error')
  onError(): void {
    if (this.el.nativeElement.src !== PLACEHOLDER) this.el.nativeElement.src = PLACEHOLDER;
  }
}

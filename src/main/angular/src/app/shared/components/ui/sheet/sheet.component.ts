import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Overlay, OverlayModule, OverlayRef, PositionStrategy } from '@angular/cdk/overlay';
import { FocusTrapFactory } from '@angular/cdk/a11y';
import { ESCAPE } from '@angular/cdk/keycodes';
import { TemplatePortal } from '@angular/cdk/portal';

@Component({
  selector: 'app-sheet',
  imports: [OverlayModule],
  template: /*html*/ `
    <ng-template #portal>
      <div
        class="absolute inset-0 flex bg-black/60"
        role="presentation"
        (click)="close()"
      >
        <section
          #panel
          [attr.aria-label]="ariaLabel()"
          class="flex h-full w-72 max-w-[85vw] flex-col bg-background shadow-2xl outline-none"
          [class.ml-auto]="side() === 'right'"
          tabindex="-1"
          (click)="$event.stopPropagation()"
          (keydown.escape)="close()"
        >
          <ng-content />
        </section>
      </div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetComponent {
  readonly open = input(false);
  readonly side = input<'left' | 'right'>('left');
  readonly ariaLabel = input('Drawer');
  readonly closed = output<void>();

  private readonly portalTemplate = viewChild.required<TemplateRef<unknown>>('portal');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly overlay = inject(Overlay);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private overlayRef: OverlayRef | null = null;
  private lastFocusedElement: HTMLElement | null = null;
  private previousOverflow = '';

  constructor() {
    effect(() => {
      if (this.open()) {
        this.attach();
      } else {
        this.detach();
      }
    });

    this.destroyRef.onDestroy(() => this.detach());
  }

  private attach(): void {
    if (this.overlayRef) return;

    this.lastFocusedElement = this.document.activeElement as HTMLElement | null;
    this.previousOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';

    const position = this.globalPosition();
    this.overlayRef = this.overlay.create({
      positionStrategy: position,
      hasBackdrop: false,
      disposeOnNavigation: true,
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });
    this.overlayRef.attach(new TemplatePortal(this.portalTemplate(), this.viewContainerRef));
    this.overlayRef.keydownEvents().subscribe(event => {
      if (event.keyCode === ESCAPE) {
        event.preventDefault();
        this.close();
      }
    });

    const focusTrap = this.focusTrapFactory.create(this.overlayRef.hostElement);
    focusTrap.focusFirstTabbableElement();
    this.panel()?.nativeElement.focus({ preventScroll: true });
  }

  private globalPosition(): PositionStrategy {
    return this.overlay
      .position()
      .global()
      [this.side() === 'right' ? 'right' : 'left']('0')
      .top('0')
      .bottom('0');
  }

  private detach(): void {
    if (!this.overlayRef) return;
    this.overlayRef.dispose();
    this.overlayRef = null;
    this.document.body.style.overflow = this.previousOverflow;
    this.lastFocusedElement?.focus({ preventScroll: true });
    this.lastFocusedElement = null;
  }

  protected close(): void {
    this.closed.emit();
  }
}

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  contentChild,
  inject,
  input,
  output,
  signal,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { ElementRef } from '@angular/core';
import { TemplateRef } from '@angular/core';
import { Overlay, OverlayModule, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { filter } from 'rxjs';

@Directive({
  selector: '[appDropdownMenuItem]',
  standalone: true,
  host: {
    role: 'menuitem',
    class:
      'flex min-h-9 cursor-pointer select-none items-center rounded-md px-3 py-2 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring',
    '(click)': 'selected.emit()',
    '(keydown.enter)': 'selected.emit()',
  },
})
export class DropdownMenuItemDirective {
  readonly selected = output<void>();
}

@Component({
  selector: 'app-dropdown-menu-trigger',
  standalone: true,
  template: /*html*/ `
    <button
      type="button"
      class="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-expanded]="menuOpen()"
      (click)="activated.emit()"
    >
      <ng-content />
    </button>
  `,
})
export class DropdownMenuTriggerComponent {
  readonly ariaLabel = input('Menu');
  readonly menuOpen = signal(false);
  readonly activated = output<void>();
  readonly element = inject(ElementRef<HTMLElement>);
}

@Component({
  selector: 'app-dropdown-menu',
  standalone: true,
  imports: [OverlayModule],
  template: /*html*/ `
    <ng-template #menu>
      <div
        class="min-w-56 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
        role="menu"
        (click)="close()"
      >
        <ng-content select="[appDropdownMenuItem]" />
      </div>
    </ng-template>
    <ng-content select="app-dropdown-menu-trigger" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenuComponent implements AfterContentInit {
  readonly disabled = input(false);
  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly trigger = contentChild(DropdownMenuTriggerComponent);
  private readonly menuTemplate = viewChild.required<TemplateRef<unknown>>('menu');
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private overlayRef: OverlayRef | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.overlayRef?.dispose());
  }

  ngAfterContentInit(): void {
    this.trigger()?.activated.subscribe(() => this.toggle());
  }

  toggle(): void {
    if (this.overlayRef) this.close();
    else this.open();
  }

  open(): void {
    const trigger = this.trigger();
    if (this.overlayRef || this.disabled() || !trigger) return;
    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(trigger.element.nativeElement)
        .withPositions([
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
          { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -8 },
        ]),
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      disposeOnNavigation: true,
    });
    this.overlayRef.attach(new TemplatePortal(this.menuTemplate(), this.viewContainerRef));
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.overlayRef
      .keydownEvents()
      .pipe(filter(e => e.key === 'Escape'))
      .subscribe(() => this.close());
    trigger.menuOpen.set(true);
    this.opened.emit();
  }

  close(): void {
    if (!this.overlayRef) return;
    this.overlayRef.dispose();
    this.overlayRef = null;
    this.trigger()?.menuOpen.set(false);
    this.closed.emit();
  }
}

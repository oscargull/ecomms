import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ContentChildren,
  DestroyRef,
  Directive,
  QueryList,
  effect,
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
        (keydown.escape)="close()"
      >
        <ng-content />
      </div>
    </ng-template>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenuComponent implements AfterContentInit {
  readonly disabled = input(false);
  readonly opened = output<void>();
  readonly closed = output<void>();

  @ContentChild(DropdownMenuTriggerComponent)
  private readonly trigger = signal<DropdownMenuTriggerComponent | null>(null);

  @ContentChildren(DropdownMenuItemDirective)
  private readonly itemQuery!: QueryList<DropdownMenuItemDirective>;

  private readonly menuTemplate = viewChild.required<TemplateRef<unknown>>('menu');
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isOpen = signal(false);
  private overlayRef: OverlayRef | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.detach());
    effect(() => {
      this.trigger()?.menuOpen.set(this.isOpen());
      this.bindItems();
    });
  }

  ngAfterContentInit(): void {
    const currentTrigger = this.trigger();
    if (currentTrigger) {
      currentTrigger.activated.subscribe(() => this.toggle());
    }
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  open(): void {
    if (this.isOpen() || this.disabled()) return;
    this.isOpen.set(true);
    const host = this.trigger()?.element.nativeElement;
    if (!host) return;
    const position = this.overlay
      .position()
      .flexibleConnectedTo(host)
      .withPositions([
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
        { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -8 },
      ]);
    this.overlayRef = this.overlay.create({
      positionStrategy: position,
      hasBackdrop: true,
      backdropClass: 'bg-transparent',
      disposeOnNavigation: true,
    });
    this.overlayRef.attach(new TemplatePortal(this.menuTemplate(), this.viewContainerRef));
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.opened.emit();
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.detach();
    this.closed.emit();
  }

  private detach(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  private bindItems(): void {
    this.itemQuery?.forEach(item => item.selected.subscribe(() => this.close()));
  }
}

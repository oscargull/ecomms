import {
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  ViewContainerRef,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Overlay, OverlayModule, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { TooltipVisualComponent } from './tooltip-visual.component';

@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective {
  readonly tooltipText = input.required<string>({ alias: 'appTooltip' });
  readonly tooltipDisabled = input(false);
  readonly tooltipHidden = output<void>();

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private overlayRef: OverlayRef | null = null;
  private timeout: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.hide());
    this.host.nativeElement.addEventListener('mouseenter', () => this.show());
    this.host.nativeElement.addEventListener('mouseleave', () => this.hide());
    this.host.nativeElement.addEventListener('focusin', () => this.show());
    this.host.nativeElement.addEventListener('focusout', () => this.hide());
  }

  show(): void {
    if (this.tooltipDisabled() || this.overlayRef) return;
    this.timeout = this.document.defaultView?.setTimeout(() => {
      this.timeout = null;
      const position = this.overlay
        .position()
        .flexibleConnectedTo(this.host)
        .withPositions([
          { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: 8 },
          { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetX: 8 },
        ]);
      this.overlayRef = this.overlay.create({ positionStrategy: position });
      const portal = new ComponentPortal(TooltipVisualComponent, this.viewContainerRef);
      const instance = this.overlayRef.attach(portal);
      instance.setInput('text', this.tooltipText());
    }, 250) ?? null;
  }

  hide(): void {
    if (this.timeout !== null && this.document.defaultView) {
      this.document.defaultView.clearTimeout(this.timeout);
      this.timeout = null;
    }
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.tooltipHidden.emit();
  }
}

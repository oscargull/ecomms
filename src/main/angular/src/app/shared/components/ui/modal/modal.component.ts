import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: /*html*/ `
    @if (isOpen) {
      <div
        class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50"
        (click)="onBackdropClick()"
      >
        <div
          class="w-full min-w-[300px] max-w-[90vw] max-h-[90vh] overflow-auto rounded-xl border border-border bg-card shadow-xl"
          (click)="$event.stopPropagation()"
        >
          @if (title) {
            <div class="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 class="text-lg font-semibold text-card-foreground">{{ title }}</h3>
              <button
                type="button"
                (click)="close.emit()"
                class="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                &times;
              </button>
            </div>
          }
          <div class="p-6">
            <ng-content></ng-content>
          </div>
          @if (showFooter) {
            <div class="border-t border-border px-6 py-4">
              <ng-content select="[footer]"></ng-content>
            </div>
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() showFooter = true;
  @Input() closeOnBackdrop = true;
  @Output() close = new EventEmitter<void>();

  onBackdropClick(): void {
    if (this.closeOnBackdrop) {
      this.close.emit();
    }
  }
}

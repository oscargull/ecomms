import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface Business {
  business_id: number;
  name: string;
  address?: string;
  image_url?: string;
  rating?: number;
}

@Component({
  selector: 'app-business-card',
  standalone: true,
  imports: [DecimalPipe],
  template: /*html*/ `
    <div
      class="cursor-pointer overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
      (click)="select.emit(business)"
    >
      @if (business.image_url) {
        <img [src]="business.image_url" [alt]="business.name" class="h-36 w-full object-cover" />
      }
      <div class="space-y-2 p-4">
        <h4 class="text-base font-semibold text-card-foreground">{{ business.name }}</h4>
        @if (business.address) {
          <p class="text-sm text-muted-foreground">{{ business.address }}</p>
        }
        @if (business.rating) {
          <div class="flex items-center gap-2">
            <span class="text-yellow-500">{{ '★'.repeat(Math.round(business.rating)) }}</span>
            <span class="text-sm text-muted-foreground">{{ business.rating | number:'1.1-1' }}</span>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessCardComponent {
  @Input() business!: Business;
  @Output() select = new EventEmitter<Business>();

  protected readonly Math = Math;
}

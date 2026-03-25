import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Business {
  id: string;
  nombre: string;
  direccion?: string;
  imagenUrl?: string;
  rating?: number;
}

/**
 * Business/Tienda card component
 */
@Component({
  selector: 'app-business-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="business-card" (click)="select.emit(business)">
      <div class="business-image" *ngIf="business.imagenUrl">
        <img [src]="business.imagenUrl" [alt]="business.nombre" />
      </div>
      <div class="business-info">
        <h4 class="business-name">{{ business.nombre }}</h4>
        <p class="business-address" *ngIf="business.direccion">
          <i class="icon-location"></i> {{ business.direccion }}
        </p>
        <div class="business-rating" *ngIf="business.rating">
          <span class="stars">{{ '★'.repeat(Math.round(business.rating)) }}</span>
          <span class="rating-value">{{ business.rating | number:'1.1-1' }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .business-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .business-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .business-image img {
      width: 100%;
      height: 150px;
      object-fit: cover;
    }
    .business-info {
      padding: 16px;
    }
    .business-name {
      margin: 0 0 8px;
      font-size: 16px;
    }
    .business-address {
      color: #666;
      font-size: 14px;
      margin: 0 0 8px;
    }
    .business-rating {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .stars {
      color: #ffc107;
    }
    .rating-value {
      color: #666;
      font-size: 14px;
    }
  `]
})
export class BusinessCardComponent {
  @Input() business!: Business;
  @Output() select = new EventEmitter<Business>();

  protected readonly Math = Math;
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Order {
  order_id: string | number;
  purchase_id?: number;
  status: string;
  delivery_status?: 'PENDING' | 'IN_PROGRESS' | 'DELIVERED' | 'FAILED' | string;
  estimated_delivery_time?: number;
  actual_delivery_time?: number;
  total_price: number;
  order_date: string;
}

export interface DeliveryStatus {
  orderId: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'DELIVERED' | 'FAILED' | string;
  estimatedTime?: number;
  actualTime?: number;
  efficiencyIndex?: number;
}

/**
 * Order API service - handles order management
 */
@Injectable({
  providedIn: 'root'
})
export class OrderApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${this.baseUrl}/purchases/my-purchases`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getIncomingOrders(businessId: string): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${this.baseUrl}/orders/business/${businessId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  startDelivery(orderId: number | string): Observable<{ estimatedTime: number }> {
    return this.http
      .post<{ estimatedTime: number }>(`${this.baseUrl}/orders/delivery/${orderId}/start`, {}, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getDeliveryStatus(orderId: number | string): Observable<DeliveryStatus> {
    return this.http
      .get<DeliveryStatus>(`${this.baseUrl}/orders/delivery/${orderId}/status`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

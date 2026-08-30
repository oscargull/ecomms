import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Order {
  order_id: string;
  status: string;
  total_price: number;
  order_date: string;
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
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Order {
  id: string;
  estado: string;
  total: number;
  fecha: string;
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
      .get<Order[]>(`${this.baseUrl}/pedidos/mis-pedidos`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getIncomingOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${this.baseUrl}/pedidos/entrantes`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

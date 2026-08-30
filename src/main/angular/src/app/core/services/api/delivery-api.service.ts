import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface DeliveryRoute {
  deliveryId: string;
  purchaseId: number;
  customerId: number;
  status: 'ACTIVE' | 'COMPLETED';
  route: {
    waypoints: Array<{ lat: number; lon: number; type: 'store' | 'destination' }>;
    metrics: {
      totalDistanceMeters: number;
      totalDurationSeconds: number;
      simulatedDurationSeconds: number;
      routeGeometry: [number, number][];
    };
  };
}

/**
 * Delivery API service - handles delivery-related HTTP calls
 */
@Injectable({
  providedIn: 'root'
})
export class DeliveryApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getActiveDeliveries(): Observable<DeliveryRoute[]> {
    return this.http
      .get<DeliveryRoute[]>(`${this.baseUrl}/delivery/redis/active`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  planRoute(compraId: number): Observable<any> {
    return this.http
      .post<any>(`${this.baseUrl}/delivery/purchases/${compraId}/plan`, {}, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getRoute(compraId: number): Observable<any> {
    return this.http
      .get<any>(`${this.baseUrl}/delivery/purchases/${compraId}/route`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

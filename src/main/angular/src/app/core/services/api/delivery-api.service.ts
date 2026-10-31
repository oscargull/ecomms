import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface DeliveryWaypoint {
  sequence?: number;
  type: 'store' | 'destination' | string;
  businessId?: number;
  customerId?: number;
  lat: number;
  lon: number;
  itemsCount?: number;
  cumulativeDistanceMeters?: number;
  cumulativeDurationSeconds?: number;
}

export interface DeliveryRoute {
  deliveryId: string;
  driverId?: string;
  status: 'ACTIVE' | 'COMPLETED' | string;
  purchaseId: number;
  customerId: number;
  startTime: string;
  lastUpdated?: string;
  eventType?: 'DELIVERY_STARTED' | 'STATUS_UPDATED' | 'DELIVERY_COMPLETED' | string;
  route: {
    routeId?: string;
    waypoints: Array<{ lat: number; lon: number; type: 'store' | 'destination'; businessId?: number }>;
    metrics: {
      totalDistanceMeters: number;
      totalDurationSeconds: number;
      simulatedDurationSeconds: number;
      routeGeometry: [number, number][];
    };
  };
}

export interface RankedRoute {
  routeIndex: number;
  efficiencyScore: number;
  efficiencyPercentage: number;
  durationMinutes: number;
  distanceKm: number;
  geometry: [number, number][];
  waypoints?: Array<{ lat: number; lon: number; name?: string }>;
}

export interface PurchaseItem {
  purchase_item_id: number;
  purchase_id: number;
  product_id: number;
  business_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  approved: boolean;
  purchase_status: string;
  delivery_address?: string;
  customer_id: number;
  customer_name?: string;
  product_title?: string;
}

export interface DeliverySummary {
  purchaseId: number;
  totalStores: number;
  storesCompletamenteAprobadas: number;
  totalItems: number;
  itemsApproved: number;
  totalDistanceKm?: number;
  routeGeometry?: [number, number][];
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

  getRankedRoutes(purchaseId: number, topK = 3): Observable<{ rankedRoutes: RankedRoute[] }> {
    return this.http
      .get<{ rankedRoutes: RankedRoute[] }>(`${this.baseUrl}/delivery/purchases/${purchaseId}/ranked-routes`, {
        params: { topK: topK.toString() },
      })
      .pipe(catchError(this.handleError));
  }

  getBusinessPurchaseItems(businessId: number | string, onlyPending = true): Observable<PurchaseItem[]> {
    return this.http
      .get<PurchaseItem[]>(`${this.baseUrl}/purchases/businesses/${businessId}/items`, {
        headers: this.getHeaders(),
        params: { onlyPending: onlyPending.toString() },
      })
      .pipe(catchError(this.handleError));
  }

  approveItem(itemId: number, approved = true): Observable<void> {
    return this.http
      .post<void>(`${this.baseUrl}/purchases/items/${itemId}/approve`, { approved }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getSummaryDelivery(purchaseId: number | string): Observable<DeliverySummary> {
    return this.http
      .get<DeliverySummary>(`${this.baseUrl}/purchases/${purchaseId}/summary-delivery`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

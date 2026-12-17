import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Business {
  business_id: number;
  user_id?: number | null;
  name: string;
  type?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  website?: string;
  rating?: number;
  total_ratings?: number;
  image_url?: string;
  opening_hours?: string;
  delivery_radius_km?: number;
  delivery_extra_cost_outside_radius?: number;
  location?: {
    fullAddress?: string;
    latitude?: number;
    longitude?: number;
    city?: string;
    postalCode?: string;
  };
}

export interface InventoryItem {
  product_id?: number;
  productId?: number;
  code?: string;
  sku?: string;
  title?: string;
  nombre?: string;
  description?: string;
  category?: string;
  brand?: string;
  price?: number;
  precioVenta?: number;
  precioCoste?: number;
  imageUrl?: string;
  imagen?: string;
  stock?: number;
  tags?: string[];
}

export interface BusinessStats {
  totalSales: number;
  salesLast30Days: number;
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  topProducts: { productId: number; title: string; soldQuantity: number; totalRevenue: number }[];
}

export interface RegisterBusinessPayload {
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  fullAddress?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
  openingHours?: string;
  source?: string;
}

/**
 * Business API service - handles all business/store-related HTTP calls
 */
@Injectable({
  providedIn: 'root'
})
export class BusinessApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<Business[]> {
    return this.http
      .get<Business[]>(`${this.baseUrl}/businesses`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<Business> {
    return this.http
      .get<Business>(`${this.baseUrl}/businesses/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getNearby(lat: number, lng: number, radioKm: number = 5): Observable<Business[]> {
    return this.http
      .get<Business[]>(`${this.baseUrl}/businesses/nearby`, {
        headers: this.getHeaders(),
        params: { lat: lat.toString(), lng: lng.toString(), radioKm: radioKm.toString() }
      })
      .pipe(catchError(this.handleError));
  }

  getInventory(id: number): Observable<InventoryItem[]> {
    return this.http
      .get<InventoryItem[]>(`${this.baseUrl}/businesses/${id}/inventory`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getStatistics(id: number): Observable<BusinessStats> {
    return this.http
      .get<BusinessStats>(`${this.baseUrl}/businesses/${id}/statistics`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getInventoryOnSale(id: number): Observable<InventoryItem[]> {
    return this.http
      .get<InventoryItem[]>(`${this.baseUrl}/businesses/${id}/inventory/on-sale`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  registerBusiness(payload: RegisterBusinessPayload): Observable<Business> {
    return this.http
      .post<Business>(`${this.baseUrl}/businesses/register-business`, payload, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  claimBusiness(businessId: number | string): Observable<{ success: boolean }> {
    return this.http
      .post<{ success: boolean }>(`${this.baseUrl}/businesses/select`, { business_id: Number(businessId) }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  updateConfig(config: Record<string, unknown>): Observable<Business> {
    return this.http
      .put<Business>(`${this.baseUrl}/businesses/my-business/config`, config, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  setProductsOnSale(
    businessId: number,
    items: { productId: number; salePrice?: number }[],
  ): Observable<{ success: boolean }> {
    return this.http
      .post<{ success: boolean }>(
        `${this.baseUrl}/businesses/${businessId}/inventory/on-sale`,
        { products: items },
        { headers: this.getHeaders() },
      )
      .pipe(catchError(this.handleError));
  }

  removeProductFromSale(businessId: number, productId: number): Observable<{ success: boolean }> {
    return this.http
      .delete<{ success: boolean }>(
        `${this.baseUrl}/businesses/${businessId}/inventory/on-sale/${productId}`,
        { headers: this.getHeaders() },
      )
      .pipe(catchError(this.handleError));
  }

  setProductOnOffer(
    businessId: number,
    productId: number,
    onOffer: boolean,
    discountedPrice?: number,
  ): Observable<{ success: boolean }> {
    return this.http
      .post<{ success: boolean }>(
        `${this.baseUrl}/businesses/${businessId}/inventory/offer/${productId}`,
        { onOffer, discountedPrice },
        { headers: this.getHeaders() },
      )
      .pipe(catchError(this.handleError));
  }

  addSupplier(businessId: number, supplierId: number): Observable<{ success: boolean }> {
    return this.http
      .post<{ success: boolean }>(
        `${this.baseUrl}/businesses/${businessId}/suppliers/${supplierId}`,
        {},
        { headers: this.getHeaders() },
      )
      .pipe(catchError(this.handleError));
  }
}

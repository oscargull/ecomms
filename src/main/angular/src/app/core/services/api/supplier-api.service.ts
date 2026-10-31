import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';
import { Product } from './product-api.service';

export interface Supplier {
  supplier_id: number;
  name: string;
  type?: string;
  city?: string;
  address?: string;
  average_rating?: number;
}

export interface SupplierCatalog {
  success: boolean;
  supplier: Supplier;
  products: Product[];
}

/**
 * Supplier API service - handles supplier listing and catalog calls
 */
@Injectable({
  providedIn: 'root',
})
export class SupplierApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<Supplier[]> {
    return this.http
      .get<Supplier[]>(`${this.baseUrl}/suppliers`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getByBusiness(businessId: number): Observable<Supplier[]> {
    return this.http
      .get<Supplier[]>(`${this.baseUrl}/suppliers/business/${businessId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getCatalog(id: number, pageSize = 50): Observable<SupplierCatalog> {
    const params = new HttpParams().set('pageSize', pageSize.toString());
    return this.http
      .get<SupplierCatalog>(`${this.baseUrl}/suppliers/${id}/catalog`, { params, headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

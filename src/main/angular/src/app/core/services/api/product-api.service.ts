import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Product {
  code: string;
  title: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

/**
 * Product API service - handles all product-related HTTP calls
 */
@Injectable({
  providedIn: 'root'
})
export class ProductApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.baseUrl}/products`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getProductByCode(code: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.baseUrl}/products/${code}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

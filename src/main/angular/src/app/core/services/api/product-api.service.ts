import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Product {
  id: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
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
      .get<Product[]>(`${this.baseUrl}/productos`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getProductById(id: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.baseUrl}/productos/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
}

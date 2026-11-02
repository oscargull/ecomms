import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface Product {
  product_id?: number;
  code: string;
  title: string;
  description?: string;
  price?: number;
  base_price?: number;
  category?: string;
  imageUrl?: string;
  brand?: string;
  quantity_value?: number;
  quantity_unit?: string;
  similarity?: number;
  stock?: number;
}

export interface SemanticSearchResponse {
  success: boolean;
  results: Product[];
  total: number;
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

  getActiveProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.baseUrl}/products/active`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  semanticSearch(
    query: string,
    limit = 10,
    threshold = 0.7,
  ): Observable<SemanticSearchResponse> {
    const params = new HttpParams({ fromObject: { query, limit: limit.toString(), threshold: threshold.toString() } });
    return this.http
      .get<SemanticSearchResponse>(`${this.baseUrl}/products/search-embeddings`, { params })
      .pipe(catchError(this.handleError));
  }

  getCategories(): Observable<string[]> {
    return this.http
      .get<string[]>(`${this.baseUrl}/products/openfoodfacts/categories`)
      .pipe(catchError(this.handleError));
  }

  searchOpenFoodFacts(search = '', pageSize = 20): Observable<Product[]> {
    const params = new HttpParams({ fromObject: { search, pageSize: pageSize.toString() } });
    return this.http
      .get<Product[]>(`${this.baseUrl}/products/openfoodfacts`, { params, headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  saveProduct(product: Partial<Product>): Observable<{ success: boolean; product: Product; message?: string }> {
    return this.http
      .post<{ success: boolean; product: Product; message?: string }>(
        `${this.baseUrl}/products`,
        product,
        { headers: this.getHeaders() },
      )
      .pipe(catchError(this.handleError));
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface CustomerLocation {
  latitude?: number;
  longitude?: number;
  fullAddress?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export interface Customer {
  customer_id: number;
  user_id: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  location?: CustomerLocation;
}

@Injectable({ providedIn: 'root' })
export class CustomerApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getMyCustomer(): Observable<Customer> {
    return this.http
      .get<Customer>(`${this.baseUrl}/customers/my-customer`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  updateMyLocation(payload: CustomerLocation): Observable<{ customer: Customer }> {
    return this.getMyCustomer().pipe(
      switchMap(customer =>
        this.http.post<{ customer: Customer }>(`${this.baseUrl}/customers/${customer.customer_id}/location`, payload, {
          headers: this.getHeaders(),
        }),
      ),
      catchError(this.handleError),
    );
  }
}

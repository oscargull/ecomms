import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface User {
  user_id: string;
  username: string;
  email: string;
  name: string;
  roles: string[];
}

export interface RegisterData {
  username: string;
  email: string;
  name: string;
  password: string;
  roles?: string[];
}

export interface AuthStatus {
  isAuthenticated: boolean;
  role: string;
}

export interface OwnedBusiness {
  business_id: string;
  name: string;
}

/**
 * User API service - handles user management
 */
@Injectable({
  providedIn: 'root'
})
export class UserApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getMe(): Observable<User> {
    return this.http
      .get<User>(`${this.baseUrl}/me`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  login(username: string, password: string): Observable<{ token: string }> {
    return this.http
      .post<{ token: string }>(`${this.baseUrl}/login`, { username, password })
      .pipe(catchError(this.handleError));
  }

  register(userData: RegisterData): Observable<User> {
    return this.http
      .post<User>(`${this.baseUrl}/register`, userData)
      .pipe(catchError(this.handleError));
  }

  getAuthStatus(): Observable<AuthStatus> {
    return this.http
      .get<AuthStatus>(`${this.baseUrl}/auth/status`)
      .pipe(catchError(this.handleError));
  }

  getMyBusiness(): Observable<OwnedBusiness | null> {
    return this.http
      .get<OwnedBusiness | null>(`${this.baseUrl}/businesses/my-business`, { headers: this.getHeaders() })
      .pipe(
        catchError((error) => {
          console.error('Error loading my business:', error);
          return of(null);
        })
      );
  }
}

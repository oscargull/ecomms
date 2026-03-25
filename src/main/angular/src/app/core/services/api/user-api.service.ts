import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
  negocioId?: string;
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
      .get<User>(`${this.baseUrl}/usuarios/me`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  login(username: string, password: string): Observable<{ token: string }> {
    return this.http
      .post<{ token: string }>(`${this.baseUrl}/login`, { username, password })
      .pipe(catchError(this.handleError));
  }

  register(userData: Partial<User> & { password: string }): Observable<User> {
    return this.http
      .post<User>(`${this.baseUrl}/register`, userData)
      .pipe(catchError(this.handleError));
  }
}

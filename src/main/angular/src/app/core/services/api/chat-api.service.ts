import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';

export interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface ChatResponse {
  message: string;
  structuredData?: any;
}

/**
 * Chat API service - handles AI assistant communication
 */
@Injectable({
  providedIn: 'root'
})
export class ChatApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getMessages(): Observable<ChatMessage[]> {
    return this.http
      .get<ChatMessage[]>(`${this.baseUrl}/chat/messages`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  sendMessage(message: string, role: string, uiContext: any): Observable<ChatResponse> {
    return this.http
      .post<ChatResponse>(
        `${this.baseUrl}/chat/message`,
        { message, role, uiContext },
        { headers: this.getHeaders() }
      )
      .pipe(catchError(this.handleError));
  }
}

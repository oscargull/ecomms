import { Injectable } from '@angular/core';
import { Subject, Observable, of } from 'rxjs';
import { catchError, filter, map } from 'rxjs/operators';

export interface DeliveryUpdate {
  purchaseId: string;
  status: string;
  location?: { lat: number; lng: number };
  timestamp: string;
}

/**
 * WebSocket service for live delivery tracking
 * Uses native WebSocket with RxJS
 */
@Injectable({
  providedIn: 'root'
})
export class DeliveryWebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 5000;
  private messageSubject = new Subject<DeliveryUpdate>();

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    // Use native WebSocket - backend should support ws:// protocol
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/deliveries`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const update = JSON.parse(event.data) as DeliveryUpdate;
        this.messageSubject.next(update);
      } catch (e) {
        console.error('Failed to parse delivery update', e);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket closed');
      this.attemptReconnect();
    };
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
      setTimeout(() => this.connect(), this.reconnectDelay);
    }
  }

  subscribeToDeliveries(): Observable<DeliveryUpdate> {
    this.connect();
    return this.messageSubject.asObservable().pipe(
      filter((update): update is DeliveryUpdate => !!update),
      catchError((error) => {
        console.error('Delivery subscription error:', error);
        return of();
      })
    );
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
    this.messageSubject.complete();
  }
}

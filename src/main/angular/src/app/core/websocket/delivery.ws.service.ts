import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Client, IMessage } from '@stomp/stompjs';
import { DeliveryRoute } from '../services/api/delivery-api.service';

@Injectable({ providedIn: 'root' })
export class DeliveryStreamService {
  readonly deliveries = signal<DeliveryRoute[]>([]);
  readonly connected = signal(false);

  private client: Client | null = null;
  private references = 0;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  private readonly isBrowser: boolean;

  connect(): void {
    if (!this.isBrowser) return;

    this.references++;
    if (this.client) return;

    const protocol = globalThis.location?.protocol === 'https:' ? 'wss' : 'ws';
    this.client = new Client({
      brokerURL: `${protocol}://${globalThis.location.host}/ws/websocket`,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });
    this.client.onConnect = () => {
      this.connected.set(true);
      this.client?.subscribe('/topic/deliveries', message => this.receive(message));
      this.client?.publish({ destination: '/app/deliveries.subscribe', body: '{}' });
    };
    this.client.onWebSocketClose = () => this.connected.set(false);
    this.client.onStompError = frame => console.error('STOMP delivery error', frame.headers['message']);
    this.client.activate();
  }

  release(): void {
    if (this.references === 0) return;
    this.references--;
    if (this.references > 0) return;

    const client = this.client;
    this.client = null;
    this.connected.set(false);
    void client?.deactivate();
  }

  private receive(message: IMessage): void {
    try {
      const payload = JSON.parse(message.body);
      if (Array.isArray(payload)) {
        this.deliveries.set(payload.filter(delivery => delivery.status === 'ACTIVE'));
        return;
      }
      this.applyDelivery(payload as DeliveryRoute);
    } catch (error) {
      console.error('Invalid delivery message', error);
    }
  }

  private applyDelivery(delivery: DeliveryRoute): void {
    if (!delivery?.deliveryId) return;

    this.deliveries.update(current => {
      if (delivery.status !== 'ACTIVE' || delivery.eventType === 'DELIVERY_COMPLETED') {
        return current.filter(item => item.deliveryId !== delivery.deliveryId);
      }
      const next = current.filter(item => item.deliveryId !== delivery.deliveryId);
      next.push(delivery);
      return next;
    });
  }
}

import { Inject, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Client, IMessage } from '@stomp/stompjs';
import { DeliveryApiService, DeliveryRoute } from '../services/api/delivery-api.service';
import { AuthService } from '../services/state/auth.service';

/**
 * Active deliveries the current viewer may see, kept live over STOMP.
 * The backend decides the scope: admins get every delivery, users the ones they
 * take part in (as customer or store owner), guests an anonymized public feed.
 */
@Injectable({ providedIn: 'root' })
export class DeliveryStreamService {
  readonly deliveries = signal<DeliveryRoute[]>([]);
  readonly connected = signal(false);

  private client: Client | null = null;
  private references = 0;
  private readonly auth = inject(AuthService);
  private readonly api = inject(DeliveryApiService);
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  connect(): void {
    if (!this.isBrowser) return;

    this.references++;
    if (this.client) return;

    // REST gives the current snapshot (same visibility rules), STOMP the changes after it.
    this.api
      .getActiveDeliveries()
      .subscribe((list) => this.deliveries.set(list.filter((d) => d.status === 'ACTIVE')));

    // ponytail: scope fixed at connect time; pages that change login state are destroyed and reconnect.
    const destination = this.auth.isAdmin()
      ? '/topic/admin/deliveries'
      : this.auth.isAuthenticated()
        ? '/user/queue/deliveries'
        : '/topic/deliveries.public';
    const token = localStorage.getItem('token');
    const protocol = globalThis.location?.protocol === 'https:' ? 'wss' : 'ws';

    this.client = new Client({
      brokerURL: `${protocol}://${globalThis.location.host}/ws/websocket`,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });
    this.client.onConnect = () => {
      this.connected.set(true);
      this.client?.subscribe(destination, (message) => this.receive(message));
    };
    this.client.onWebSocketClose = () => this.connected.set(false);
    this.client.onStompError = (frame) =>
      console.error('STOMP delivery error', frame.headers['message']);
    this.client.activate();
  }

  release(): void {
    if (this.references === 0) return;
    this.references--;
    if (this.references > 0) return;

    const client = this.client;
    this.client = null;
    this.connected.set(false);
    this.deliveries.set([]);
    void client?.deactivate();
  }

  private receive(message: IMessage): void {
    try {
      const delivery = JSON.parse(message.body) as DeliveryRoute;
      if (!delivery?.deliveryId) return;
      this.deliveries.update((current) => {
        const others = current.filter((item) => item.deliveryId !== delivery.deliveryId);
        const finished =
          delivery.status !== 'ACTIVE' || delivery.eventType === 'DELIVERY_COMPLETED';
        return finished ? others : [...others, delivery];
      });
    } catch (error) {
      console.error('Invalid delivery message', error);
    }
  }
}

import { Component, signal, output, inject, ElementRef, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { LucideMessageSquare } from '@lucide/angular';
import { ChatApiService } from '../../../../core/services/api/chat-api.service';

interface ChatMessage {
  id: number;
  message: string;
  timestamp: string;
  sender: 'user' | 'bot';
}

/**
 * Floating chat toggle component. UI shell only — no backend wiring yet.
 * Ported from React ChatTab.jsx for visual structure.
 */
@Component({
  selector: 'app-chat-toggle',
  standalone: true,
  imports: [LucideMessageSquare],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: /*html*/ `
    @if (isOpen()) {
      <div class="fixed bottom-20 right-4 z-50 flex w-[360px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl sm:w-[380px]"
           style="height: 500px;">
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-border bg-primary px-4 py-3">
          <div class="flex items-center gap-2">
            <span class="text-lg">💬</span>
            <span class="text-sm font-semibold text-primary-foreground">Support Chat</span>
          </div>
          <button
            (click)="isOpen.set(false)"
            class="flex h-7 w-7 items-center justify-center rounded-md text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10"
            aria-label="Minimize chat"
          >
            ➖
          </button>
        </div>

        <!-- Messages area -->
        <div #messagesContainer class="flex-1 overflow-y-auto p-4">
          @if (loading()) {
            <div class="py-8 text-center text-sm text-muted-foreground">
              Loading messages...
            </div>
          } @else if (messages().length === 0) {
            <div class="py-8 text-center text-sm text-muted-foreground">
              <p class="text-2xl">💬</p>
              <p class="mt-2">No messages yet. Send the first one!</p>
            </div>
          } @else {
            @for (msg of messages(); track msg.id) {
              <div
                class="mb-3 flex"
                [class.justify-end]="msg.sender === 'user'"
                [class.justify-start]="msg.sender !== 'user'"
              >
                <div
                  class="max-w-[80%] rounded-xl px-4 py-2.5 text-sm"
                  [class.bg-primary]="msg.sender === 'user'"
                  [class.text-primary-foreground]="msg.sender === 'user'"
                  [class.bg-muted]="msg.sender !== 'user'"
                  [class.text-foreground]="msg.sender !== 'user'"
                >
                  {{ msg.message }}
                </div>
              </div>
            }
          }
          <div #messagesEnd></div>
        </div>

        <!-- Error -->
        @if (error()) {
          <div class="border-t border-destructive/50 bg-destructive/10 px-4 py-2 text-center text-xs text-destructive">
            {{ error() }}
          </div>
        }

        <!-- Input form -->
        <form (submit)="handleSubmit($event)" class="flex items-center gap-2 border-t border-border p-3">
          <input
            type="text"
            class="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Type your message..."
            [value]="messageInput()"
            (input)="messageInput.set($any($event.target).value)"
            autofocus
          />
          <button
            type="submit"
            [disabled]="!messageInput().trim()"
            class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            ➤
          </button>
        </form>
      </div>
    } @else {
      <!-- Floating toggle button -->
      <button
        (click)="isOpen.set(true)"
        class="fixed bottom-6 right-4 z-50 flex size-14 items-center justify-center border-2 border-border bg-signal text-signal-foreground shadow-[4px_4px_0_var(--foreground)] transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
        aria-label="Open chat"
      >
        <svg lucideMessageSquare [size]="22" aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class ChatToggleComponent {
  private chatApi = inject(ChatApiService);
  private messagesEnd = viewChild<ElementRef>('messagesEnd');
  private messagesContainer = viewChild<ElementRef>('messagesContainer');

  isOpen = signal(false);
  messages = signal<ChatMessage[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  messageInput = signal('');

  /** Placeholder submit — will wire to ChatApiService.sendMessage() */
  handleSubmit(event: Event): void {
    event.preventDefault();
    const text = this.messageInput().trim();
    if (!text) return;

    // Optimistic add
    const userMsg: ChatMessage = {
      id: Date.now(),
      message: text,
      timestamp: new Date().toISOString(),
      sender: 'user',
    };
    this.messages.update(msgs => [...msgs, userMsg]);
    this.messageInput.set('');

    // TODO: Wire to ChatApiService.sendMessage() when backend is ready
    // For now, show a placeholder bot response
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: Date.now() + 1,
        message: 'This is a placeholder response. Chat backend integration coming soon.',
        timestamp: new Date().toISOString(),
        sender: 'bot',
      };
      this.messages.update(msgs => [...msgs, botMsg]);
    }, 500);
  }
}

import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-chat-overlay',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="fixed bottom-5 right-5 z-50">
        <button
          type="button"
          (click)="toggle()"
          class="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
        >
          {{ isOpen() ? '✕' : '💬' }}
        </button>

        @if (isOpen()) {
          <div class="absolute bottom-16 right-0 flex h-[500px] w-[350px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl">
            <div class="rounded-t-xl bg-primary px-4 py-3 text-primary-foreground">
              <h4 class="m-0 text-sm font-semibold">{{ t('chat.title') }}</h4>
            </div>

            <div class="flex-1 overflow-y-auto p-4">
              @for (msg of messages(); track msg) {
                <div
                  class="mb-2 max-w-[80%] rounded-lg px-3 py-2 text-sm"
                  [class]="msg.role === 'user'
                    ? 'ml-auto bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'"
                >
                  {{ msg.content }}
                </div>
              }
            </div>

            <form [formGroup]="chatForm" (ngSubmit)="sendMessage()" class="flex gap-2 border-t border-border p-3">
              <input
                formControlName="message"
                [placeholder]="t('chat.placeholder')"
                (keyup.enter)="sendMessage()"
                class="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {{ t('chat.send') }}
              </button>
            </form>
          </div>
        }
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatOverlayComponent {
  private readonly fb = inject(FormBuilder);

  isOpen = signal(false);
  messages = signal<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! I can help you find products or check your orders.' },
  ]);

  protected readonly chatForm = this.fb.nonNullable.group({
    message: [''],
  });

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  sendMessage(): void {
    const text = this.chatForm.value.message?.trim();
    if (!text) return;

    this.messages.update((m) => [...m, { role: 'user', content: text }]);
    this.chatForm.reset();
  }
}

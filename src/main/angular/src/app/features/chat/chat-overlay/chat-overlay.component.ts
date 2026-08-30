import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * AI Chat assistant overlay component
 */
@Component({
  selector: 'app-chat-overlay',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="chat-overlay" [class.open]="isOpen()">
      <button class="chat-toggle" (click)="toggle()">
        {{ isOpen() ? '✕' : '💬' }}
      </button>

      <div class="chat-panel" *ngIf="isOpen()">
        <div class="chat-header">
          <h4>AI Assistant</h4>
        </div>

        <div class="chat-messages">
          <div *ngFor="let msg of messages()"
               class="message"
               [class.user]="msg.role === 'user'"
               [class.assistant]="msg.role === 'assistant'">
            {{ msg.content }}
          </div>
        </div>

        <form [formGroup]="chatForm" (ngSubmit)="sendMessage()">
          <input formControlName="message"
                 placeholder="Ask about products, orders..."
                 (keyup.enter)="sendMessage()" />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .chat-overlay {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
    }
    .chat-toggle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: none;
      background: #2196F3;
      color: white;
      font-size: 24px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .chat-panel {
      position: absolute;
      bottom: 70px;
      right: 0;
      width: 350px;
      height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      display: flex;
      flex-direction: column;
    }
    .chat-header {
      padding: 16px;
      background: #1a1a2e;
      color: white;
      border-radius: 12px 12px 0 0;
    }
    .chat-header h4 {
      margin: 0;
    }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
    }
    .message {
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 8px;
      max-width: 80%;
    }
    .message.user {
      background: #2196F3;
      color: white;
      margin-left: auto;
    }
    .message.assistant {
      background: #f0f0f0;
    }
    form {
      padding: 12px;
      border-top: 1px solid #e0e0e0;
      display: flex;
      gap: 8px;
    }
    input {
      flex: 1;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
    }
    button[type="submit"] {
      padding: 10px 16px;
      background: #2196F3;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
  `]
})
export class ChatOverlayComponent {
  isOpen = signal(false);
  messages = signal<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! I can help you find products or check your orders.' }
  ]);

  chatForm;

  constructor(private fb: FormBuilder) {
    this.chatForm = this.fb.group({
      message: ['']
    });
  }

  toggle(): void {
    this.isOpen.update(v => !v);
  }

  sendMessage(): void {
    const text = this.chatForm.value.message?.trim();
    if (!text) return;

    this.messages.update(m => [...m, { role: 'user', content: text }]);
    this.chatForm.reset();

    // TODO: Send to ChatApiService and get response
  }
}

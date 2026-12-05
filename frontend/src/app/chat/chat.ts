import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from './message';
import { ChatService } from './chat.service';

const GREETING: Message = {
  role: 'assistant',
  content: 'Hi! Ask me anything, or tell me what you need to do.'
};

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss'
})
export class Chat {
  private chatService = inject(ChatService);
  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  toggleTodos = output<void>();
  toggleFilters = output<void>();

  messages = signal<Message[]>([GREETING]);
  draft = '';
  loading = signal(false);

  constructor() {
    this.chatService.history().subscribe({
      next: saved => {
        if (saved.length) {
          this.messages.set(saved);
          this.scrollDown();
        }
      },
      error: () => { /* backend offline: keep the greeting */ }
    });
  }

  send() {
    const text = this.draft.trim();
    if (!text || this.loading()) return;

    this.push({ role: 'user', content: text });
    this.draft = '';
    this.loading.set(true);

    this.chatService.send(text).subscribe({
      next: res => {
        // show the cleaned version of the user's message
        this.messages.update(list => {
          const copy = [...list];
          for (let i = copy.length - 1; i >= 0; i--) {
            if (copy[i].role === 'user') {
              copy[i] = { ...copy[i], content: res.userMessage };
              break;
            }
          }
          return copy;
        });

        this.push({ role: 'assistant', content: res.reply });
        this.loading.set(false);
      },
      error: err => {
        this.push({
          role: 'assistant',
          content: err.error?.message ?? 'Sorry, something went wrong. Please try again.'
        });
        this.loading.set(false);
      }
    });
  }

  clear() {
    if (!confirm('Clear the whole conversation? Your tasks are kept.')) return;

    this.chatService.clear().subscribe({
      next: () => this.messages.set([GREETING]),
      error: () =>
        this.push({
          role: 'assistant',
          content: "Couldn't clear the chat. Is the backend running?"
        })
    });
  }

  private push(message: Message) {
    this.messages.update(list => [...list, message]);
    this.scrollDown();
  }

  private scrollDown() {
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}

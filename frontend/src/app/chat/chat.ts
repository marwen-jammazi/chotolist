
import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from './message';
import { ChatService } from './chat.service';
import { FilterService } from '../filter-panel/filter.service';

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss'
})
export class Chat {
  private chatService = inject(ChatService);
  private filter = inject(FilterService);

  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  toggleTodos = output<void>();
  toggleFilters = output<void>();

  messages = signal<Message[]>([
    { role: 'assistant', content: 'Hi! Ask me anything, or tell me what you need to do.' }
  ]);

  draft = '';
  loading = signal(false);

  send() {
    const text = this.filter.clean(this.draft.trim());
    if (!text || this.loading()) return;

    // history = everything BEFORE this new message
    const history = this.messages();

    this.push({ role: 'user', content: text });
    this.draft = '';
    this.loading.set(true);

    this.chatService.send(text, history).subscribe({
      next: res => {
        this.push({ role: 'assistant', content: res.reply });
        this.loading.set(false);
      },
      error: () => {
        this.push({
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.'
        });
        this.loading.set(false);
      }
    });
  }

  private push(message: Message) {
    this.messages.update(list => [...list, message]);

    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}

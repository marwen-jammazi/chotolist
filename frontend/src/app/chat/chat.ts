import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from './message';
import { extractTasks, fakeReply } from './fake-ai';
import { TodoService } from '../todo-list/todo.service';

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss'
})
export class Chat {
  private todos = inject(TodoService);
  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  toggleTodos = output<void>();

  messages = signal<Message[]>([
    { role: 'assistant', content: 'Hi! Ask me anything, or tell me what you need to do.' }
  ]);
  draft = '';
  loading = signal(false);

  send() {
    const text = this.draft.trim();
    if (!text || this.loading()) return;

    this.push({ role: 'user', content: text });
    this.draft = '';
    this.loading.set(true);

    // Fake AI delay. We replace this with the real backend later.
    setTimeout(() => {
      const tasks = extractTasks(text);
      tasks.forEach(t => this.todos.add(t));

      this.push({ role: 'assistant', content: fakeReply(text, tasks) });
      this.loading.set(false);
    }, 800);
  }

  private push(message: Message) {
    this.messages.update(list => [...list, message]);

    // keep the newest message in view
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}

import { Component, signal , output} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from './message';

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss'
})
export class Chat {
  toggleTodos = output<void>();
  messages = signal<Message[]>([
    { role: 'assistant', content: 'Hi! Ask me anything, or tell me what you need to do.' }
  ]);
  draft = '';
  loading = signal(false);

  send() {
    const text = this.draft.trim();
    if (!text || this.loading()) return;

    this.messages.update(list => [...list, { role: 'user', content: text }]);
    this.draft = '';
    this.loading.set(true);

    // Fake bot reply. We replace this with the real backend later.
    setTimeout(() => {
      this.messages.update(list => [
        ...list,
        { role: 'assistant', content: `You said: "${text}"` }
      ]);
      this.loading.set(false);
    }, 800);
  }
}

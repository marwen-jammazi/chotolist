import { Injectable, computed, signal } from '@angular/core';
import { TodoItem } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private nextId = 1;

  todos = signal<TodoItem[]>([]);

  total = computed(() => this.todos().length);
  doneCount = computed(() => this.todos().filter(t => t.done).length);

  add(title: string) {
    const clean = title.trim();
    if (!clean) return;
    this.todos.update(list => [...list, { id: this.nextId++, title: clean, done: false }]);
  }

  toggle(id: number) {
    this.todos.update(list =>
      list.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  remove(id: number) {
    this.todos.update(list => list.filter(t => t.id !== id));
  }

  clearDone() {
    this.todos.update(list => list.filter(t => !t.done));
  }
}
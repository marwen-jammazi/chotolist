import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { API_URL } from '../config';
import { TodoItem } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/todos`;

  todos = signal<TodoItem[]>([]);
  error = signal('');

  total = computed(() => this.todos().length);
  doneCount = computed(() => this.todos().filter(t => t.done).length);

  load() {
    this.http.get<TodoItem[]>(this.url).subscribe({
      next: list => {
        this.todos.set(list);
        this.error.set('');
      },
      error: () => this.error.set("Couldn't load tasks. Is the backend running?")
    });
  }

  add(title: string) {
    const clean = title.trim();
    if (!clean) return;

    this.http.post<TodoItem>(this.url, { title: clean }).subscribe({
      next: item => this.todos.update(list => [...list, item]),
      error: () => this.error.set("Couldn't add the task.")
    });
  }

  toggle(id: number) {
    const current = this.todos().find(t => t.id === id);
    if (!current) return;

    this.http.patch<TodoItem>(`${this.url}/${id}`, { done: !current.done }).subscribe({
      next: updated => this.todos.update(list => list.map(t => (t.id === id ? updated : t))),
      error: () => this.error.set("Couldn't update the task.")
    });
  }

  remove(id: number) {
    this.http.delete<void>(`${this.url}/${id}`).subscribe({
      next: () => this.todos.update(list => list.filter(t => t.id !== id)),
      error: () => this.error.set("Couldn't delete the task.")
    });
  }

  clearDone() {
    this.todos().filter(t => t.done).forEach(t => this.remove(t.id));
  }

  /** Tasks that the chat created on the server. */
  append(items: TodoItem[]) {
    if (items.length) this.todos.update(list => [...list, ...items]);
  }
}

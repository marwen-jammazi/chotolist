import { Component, afterNextRender, inject, signal } from '@angular/core';
import { Chat } from './chat/chat';
import { TodoList } from './todo-list/todo-list';
import { FilterPanel } from './filter-panel/filter-panel';
import { TodoService } from './todo-list/todo.service';
import { FilterService } from './filter-panel/filter.service';

type PanelName = 'todos' | 'filters' | null;

@Component({
  selector: 'app-root',
  imports: [Chat, TodoList, FilterPanel],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private todos = inject(TodoService);
  private filters = inject(FilterService);

  panel = signal<PanelName>(null);

  constructor() {
    // runs only in the browser, never during server-side rendering
    afterNextRender(() => {
      this.todos.load();
      this.filters.load();
    });
  }

  toggle(name: 'todos' | 'filters') {
    this.panel.update(p => (p === name ? null : name));
  }
}

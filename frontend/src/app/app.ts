import { Component, signal } from '@angular/core';
import { Chat } from './chat/chat';
import { TodoList } from './todo-list/todo-list';
import { FilterPanel } from './filter-panel/filter-panel';

type PanelName = 'todos' | 'filters' | null;

@Component({
  selector: 'app-root',
  imports: [Chat, TodoList, FilterPanel],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  panel = signal<PanelName>(null);

  toggle(name: 'todos' | 'filters') {
    this.panel.update(p => (p === name ? null : name));
  }
}

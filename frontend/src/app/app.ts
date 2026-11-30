import { Component, signal } from '@angular/core';
import { Chat } from './chat/chat';
import { TodoList } from './todo-list/todo-list';

@Component({
  selector: 'app-root',
  imports: [Chat, TodoList],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  showTodos = signal(false);
}

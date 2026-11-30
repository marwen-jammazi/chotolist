import { Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TodoService } from './todo.service';

@Component({
  selector: 'app-todo-list',
  imports: [FormsModule],
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.scss'
})
export class TodoList {
  service = inject(TodoService);
  closed = output<void>();
  newTitle = '';

  add() {
    this.service.add(this.newTitle);
    this.newTitle = '';
  }
}

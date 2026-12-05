import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';
import { Message } from './message';
import { TodoItem } from '../todo-list/todo.model';
import { TodoService } from '../todo-list/todo.service';

export interface ChatResponse {
  userMessage: string;
  reply: string;
  newTodos: TodoItem[];
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);
  private todos = inject(TodoService);

  /** Spring cleans the message, remembers the history and creates the tasks. */
  send(message: string): Observable<ChatResponse> {
    return this.http
      .post<ChatResponse>(`${API_URL}/chat`, { message })
      .pipe(tap(res => this.todos.append(res.newTodos)));
  }

  history(): Observable<Message[]> {
    return this.http.get<Message[]>(`${API_URL}/chat/history`);
  }

  clear(): Observable<void> {
    return this.http.delete<void>(`${API_URL}/chat/history`);
  }
}

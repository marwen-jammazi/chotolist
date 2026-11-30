import { Injectable, inject } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Message } from './message';
import { extractTasks, fakeReply } from './fake-ai';
import { TodoService } from '../todo-list/todo.service';
import { TodoItem } from '../todo-list/todo.model';

export interface ChatResponse {
  reply: string;
  newTodos: TodoItem[];
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private todos = inject(TodoService);

  /**
   * FAKE for now. Later this becomes:
   *   return this.http.post<ChatResponse>(`${API_URL}/chat`, { message, history });
   */
  send(message: string, history: Message[]): Observable<ChatResponse> {
    return of(message).pipe(
      delay(800),
      map(text => {
        const tasks = extractTasks(text);
        const newTodos = tasks
          .map(t => this.todos.add(t))
          .filter((t): t is TodoItem => t !== null);

        return { reply: fakeReply(text, tasks), newTodos };
      })
    );
  }
}

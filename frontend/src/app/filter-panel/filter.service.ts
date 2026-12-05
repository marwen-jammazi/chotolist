import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { API_URL } from '../config';

export interface FilterWord {
  id: number;
  word: string;
}

@Injectable({ providedIn: 'root' })
export class FilterService {
  private http = inject(HttpClient);
  private url = `${API_URL}/filter-words`;

  words = signal<FilterWord[]>([]);
  error = signal('');

  load() {
    this.http.get<FilterWord[]>(this.url).subscribe({
      next: list => {
        this.words.set(list);
        this.error.set('');
      },
      error: () => this.error.set("Couldn't load the word list.")
    });
  }

  add(word: string) {
    const clean = word.trim();
    if (!clean) return;

    this.http.post<FilterWord>(this.url, { word: clean }).subscribe({
      next: created => {
        this.words.update(list => [...list, created].sort((a, b) => a.word.localeCompare(b.word)));
        this.error.set('');
      },
      error: err =>
        this.error.set(err.status === 409 ? 'That word is already blocked.' : "Couldn't add the word.")
    });
  }

  remove(id: number) {
    this.http.delete<void>(`${this.url}/${id}`).subscribe({
      next: () => this.words.update(list => list.filter(w => w.id !== id)),
      error: () => this.error.set("Couldn't remove the word.")
    });
  }
}

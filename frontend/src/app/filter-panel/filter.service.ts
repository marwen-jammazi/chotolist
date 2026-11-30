import { Injectable, signal } from '@angular/core';

const KEY = 'blocked-words';

@Injectable({ providedIn: 'root' })
export class FilterService {
  words = signal<string[]>(this.load());

  add(word: string) {
    const clean = word.trim().toLowerCase();
    if (!clean || this.words().includes(clean)) return;
    this.words.update(list => [...list, clean]);
    this.save();
  }

  remove(word: string) {
    this.words.update(list => list.filter(w => w !== word));
    this.save();
  }

  /** Replaces blocked words with *** (case-insensitive, whole words only). */
  clean(text: string): string {
    let result = text;
    for (const word of this.words()) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '***');
    }
    return result;
  }

  private load(): string[] {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.words()));
    } catch {
      /* storage unavailable, ignore */
    }
  }
}

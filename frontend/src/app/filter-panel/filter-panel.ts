import { Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterService } from './filter.service';

@Component({
  selector: 'app-filter-panel',
  imports: [FormsModule],
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.scss'
})
export class FilterPanel {
  service = inject(FilterService);
  closed = output<void>();
  newWord = '';

  add() {
    this.service.add(this.newWord);
    this.newWord = '';
  }
}

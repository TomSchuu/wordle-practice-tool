import { NgClass, NgStyle } from '@angular/common';
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-tile',
  standalone: true,
  imports: [NgClass, NgStyle],
  templateUrl: './tile.component.html',
  styleUrl: './tile.component.css',
  // angular animations is ridiculously verbose
})
export class TileComponent {
  letter = input<string>();
  result = input<string | null>();
  index = input<number>(0);
  flip = computed(() => (this.result() !== null && this.result() !== 'invalid' ? 'flip' : ''));
  error = computed(() => (this.result() === 'invalid' ? 'error' : ''));

  color = computed(() => {
    switch (this.result()) {
      case 'correct':
        return '#8FD8A8';
      case 'incorrect':
        return '#E66A78';
      case 'contains':
        return '#E7D78E';
      default:
        return 'transparent';
    }
  });

  getAnimationDelay() {
    return `${this.index() * 100}ms`;
  }
}

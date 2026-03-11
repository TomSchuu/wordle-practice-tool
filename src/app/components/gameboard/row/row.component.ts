import { Component, computed, input, Signal } from '@angular/core';
import { TileComponent } from './tile/tile.component';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-row',
  standalone: true,
  imports: [TileComponent, NgFor],
  templateUrl: './row.component.html',
  styleUrl: './row.component.css',
})
export class RowComponent {
  data = input<{ guess: string[]; result?: string[] }>({ guess: [] });
  combined = computed<{ letter: string; result: string | null }[]>(() => {
    return this.data().guess.map((letter, index) => {
      return {
        letter,
        result: this.data().result?.[index] ?? null,
      };
    });
  });
}

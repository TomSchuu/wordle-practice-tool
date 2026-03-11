import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ModalPopupService {
  isModalOpen = signal(true);
  save = signal(false);
  attemps = signal(0);
  word = signal('');
  guesses = signal<string[]>([]);
  imageRepresentation = signal<(string | undefined)[]>([]);

  openModal(
    gameOver: boolean,
    attempts: number,
    word: string,
    imageRepresentation: (string | undefined)[],
    guesses: string[],
  ) {
    this.isModalOpen.set(true);

    this.save.set(gameOver);
    this.attemps.set(attempts);
    this.word.set(word);
    this.imageRepresentation.set(imageRepresentation);
    this.guesses.set(guesses);
  }

  closeModal() {
    this.isModalOpen.set(false);
  }
}

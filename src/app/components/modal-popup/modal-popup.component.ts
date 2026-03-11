import { Component, Input, input, OnInit, signal } from '@angular/core';
import { AsyncPipe, DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalPopupService } from './modal-popup.service';
import { Game, GameboardService } from '../gameboard/gameboard.service';
import { catchError, EMPTY, Observable, tap } from 'rxjs';
import { fetchAuthSession } from 'aws-amplify/auth';

@Component({
  selector: 'app-modal-popup',
  standalone: true,
  imports: [NgIf, FormsModule, NgClass, NgFor, AsyncPipe, DatePipe],
  templateUrl: './modal-popup.component.html',
  styleUrl: './modal-popup.component.css',
  // maybe attempt angular animation to open the modal
})
export class ModalPopupComponent implements OnInit {
  history$: Observable<Game[]> | undefined = undefined;

  @Input() signOut!: () => void; // No idea why the modern input<>() signal pass doesn't work here, only old decorator
  @Input() user!: string;

  name = '';
  showHistory = false;
  error = signal<string | null>(null);
  gameSaved = signal(false);

  constructor(
    public modalPopupService: ModalPopupService,
    private gameboardService: GameboardService,
  ) {}

  ngOnInit(): void {
    this.name = this.user.substring(0, this.user.indexOf('@'));
  }

  play() {
    if (this.name.trim() === '') {
      this.error.set('border-red-500');
      return;
    }

    this.error.set(null);
    this.gameSaved.set(false);

    // warm serverless functions
    this.gameboardService.isValidWord('test').subscribe();
    this.gameboardService.checkGuess('test', 'test').subscribe();

    this.modalPopupService.closeModal();
  }

  getHistory() {
    if (this.name.trim() === '') {
      this.error.set('border-red-500');
      return;
    }

    this.error.set(null);

    this.history$ = this.gameboardService.getGameHistory(this.name);
  }

  saveGame() {
    this.gameboardService
      .saveGameplay({
        player: this.name,
        playDate: Date.now(),
        word: this.modalPopupService.word(),
        guesses: this.modalPopupService.guesses(),
      })
      .pipe(
        tap(() => {
          this.modalPopupService.save.set(false);
          this.gameSaved.set(true);
        }),
        catchError(() => {
          console.error('Error saving game');
          return EMPTY;
        }),
      )
      .subscribe();
  }

  toggleHistory(toggle: boolean) {
    this.showHistory = toggle;
    this.error.set(null);
  }
}

import { Component, computed, HostListener, input, OnInit, signal } from '@angular/core';
import { RowComponent } from './row/row.component';
import { AsyncPipe, NgFor } from '@angular/common';
import { GameboardService } from './gameboard.service';
import {
  catchError,
  EMPTY,
  finalize,
  Observable,
  shareReplay,
  switchMap,
  tap,
  timer,
  withLatestFrom,
} from 'rxjs';
import { ModalPopupService } from '../modal-popup/modal-popup.service';
import { fetchAuthSession } from 'aws-amplify/auth';

@Component({
  selector: 'app-gameboard',
  standalone: true,
  imports: [RowComponent, NgFor, AsyncPipe],
  templateUrl: './gameboard.component.html',
  styleUrl: './gameboard.component.css',
})
export class GameboardComponent implements OnInit {
  word$!: Observable<{ result: string }>;

  isLoading = false;
  gameOver = false;
  guessCount = 0;
  guesses = signal<{ guess: string[]; result?: string[] }[]>([]);
  paddedGuesses = computed(() => {
    const emptyGuesses = Array(6 - this.guesses().length).fill({
      guess: [' ', ' ', ' ', ' ', ' '],
    });
    return [...this.guesses(), ...emptyGuesses];
  });

  constructor(
    private gameboardService: GameboardService,
    private modalPopupService: ModalPopupService,
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const session = await fetchAuthSession();
      localStorage.setItem('accessToken', session.tokens?.idToken?.toString() ?? '');
    } catch (error) {
      console.error('Error fetching user', error);
    }

    this.word$ = this.gameboardService.getNextWord().pipe(shareReplay(1));
  }

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if (this.isLoading || this.modalPopupService.isModalOpen() || this.gameOver) {
      return;
    }

    if (!this.guesses()[this.guessCount]) {
      this.guesses.update((currentGuesses) => [...currentGuesses, { guess: this.padGuess([]) }]);
    }

    if (event.key.match(/^[a-zA-Z]$/)) {
      this.handleCharacter(event.key.toUpperCase());
    } else if (event.key === 'Backspace') {
      this.handleBackspace();
    } else if (event.key === 'Enter') {
      this.handleEnter();
    }
  }

  private padGuess(guess: string[]): string[] {
    return [...guess, ...Array(5 - guess.length).fill(' ')];
  }

  handleCharacter(key: string): void {
    const currentGuess = this.guesses()[this.guessCount].guess.filter((chr) => chr !== ' ');

    if (currentGuess.length < 5) {
      this.guesses.update((currentGuesses) => {
        const updatedGuesses = [...currentGuesses];
        const updatedGuess = [...currentGuess, key];
        updatedGuesses[this.guessCount] = {
          guess: this.padGuess(updatedGuess),
        };
        return updatedGuesses;
      });
    }
  }

  handleBackspace(): void {
    const currentGuess = this.guesses()[this.guessCount].guess.filter((chr) => chr !== ' ');

    if (currentGuess.length > 0) {
      this.guesses.update((currentGuesses) => {
        const updatedGuesses = [...currentGuesses];
        const updatedGuess = currentGuess.slice(0, -1);
        updatedGuesses[this.guessCount] = {
          guess: this.padGuess(updatedGuess),
        };
        return updatedGuesses;
      });
    }
  }

  handleEnter(): void {
    const currentGuess = this.guesses()[this.guessCount].guess.filter((chr) => chr !== ' ');

    if (currentGuess.length === 5 && this.guessCount < 6) {
      const guess = currentGuess.join('');
      this.isLoading = true;

      this.gameboardService
        .isValidWord(guess.toLowerCase())
        .pipe(
          tap((response) => {
            if (!response.result) {
              throw new Error('Invalid Word');
            }
          }),
          withLatestFrom(this.word$),
          switchMap(([_, wordResponse]) => {
            return this.gameboardService.checkGuess(guess.toLowerCase(), wordResponse.result);
          }),
          tap((checkGuessResponse) => {
            this.guesses.update((currentGuesses) => {
              const updatedGuesses = [...currentGuesses];
              updatedGuesses[this.guessCount] = {
                guess: this.padGuess(currentGuess),
                result: checkGuessResponse.result,
              };
              return updatedGuesses;
            });

            const isCorrectGuess = checkGuessResponse.result.every((value) => value === 'correct');
            const isOutOfGuesses = this.guessCount === 5;

            if (isCorrectGuess || isOutOfGuesses) {
              this.gameOver = true;
              timer(1000).subscribe(() => {
                this.word$
                  .pipe(
                    tap((word) => {
                      this.modalPopupService.openModal(
                        true,
                        this.guessCount + 1,
                        word.result,
                        this.getImageRepresentation(),
                        this.guesses().map((guess) => guess.guess.join('')),
                      );
                    }),
                  )
                  .subscribe();

                this.resetGame();
              });
            } else {
              this.guessCount++;
            }
          }),
          catchError((error) => {
            console.error('Error validating word', error);
            this.guesses.update((currentGuesses) => {
              const updatedGuesses = [...currentGuesses];
              updatedGuesses[this.guessCount] = {
                guess: this.padGuess(currentGuess),
                result: Array(5).fill('invalid'),
              };
              return updatedGuesses;
            });
            return EMPTY;
          }),
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe();
    }
  }

  private getImageRepresentation(): (string | undefined)[] {
    return this.guesses().map((guess) => {
      return guess.result
        ?.map((chr) => {
          switch (chr) {
            case 'correct':
              return '🟩';
            case 'incorrect':
              return '🟥';
            case 'contains':
              return '🟨';
            default:
              return '❓';
          }
        })
        .join('');
    });
  }

  private resetGame(): void {
    this.guessCount = 0;
    this.guesses.update(() => []);
    this.word$ = this.gameboardService.getNextWord().pipe(shareReplay(1));
    this.gameOver = false;
  }
}

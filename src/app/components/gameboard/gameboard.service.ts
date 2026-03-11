import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Game {
  player: string;
  playDate: number;
  word: string;
  guesses: string[];
}

@Injectable({
  providedIn: 'root',
})
export class GameboardService {
  private readonly API_URL = `https://ek4s9ondli.execute-api.us-east-1.amazonaws.com/dev`;

  constructor(private http: HttpClient) {}

  getNextWord(): Observable<{ result: string }> {
    return this.http.get<{ result: string }>(`${this.API_URL}/nextword`);
  }

  checkGuess(guess: string, word: string): Observable<{ result: string[] }> {
    return this.http.get<{ result: string[] }>(`${this.API_URL}/checkword`, {
      params: { guess, word },
    });
  }

  isValidWord(word: string): Observable<{ result: boolean }> {
    return this.http.get<{ result: boolean }>(`${this.API_URL}/isvalidword`, {
      params: { word },
    });
  }

  getGameHistory(player: string): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.API_URL}/getgamehistory`, {
      params: { player },
    });
  }

  saveGameplay(payload: Game): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/savegameplay`, payload);
  }
}

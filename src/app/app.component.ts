import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GameboardComponent } from './components/gameboard/gameboard.component';
import { ModalPopupComponent } from './components/modal-popup/modal-popup.component';
import { DatePipe } from '@angular/common';
import { AmplifyAuthenticatorModule, AuthenticatorService } from '@aws-amplify/ui-angular';
import { Amplify } from 'aws-amplify';

import awsExports from '../aws-exports.js';

Amplify.configure(awsExports);
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    GameboardComponent,
    DatePipe,
    ModalPopupComponent,
    AmplifyAuthenticatorModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = Date.now();

  constructor(public authenticatorService: AuthenticatorService) {
    Amplify.configure(awsExports);
  }
}

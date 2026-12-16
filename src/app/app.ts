import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {TopBarComponent} from './core/component/top-bar.component/top-bar.component';
import { FooterComponent } from './core/component/footer.component/footer.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopBarComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}

import { Component } from '@angular/core';
import {HomeComponent} from '../../../../app/features/home/components/home.component/home.component';
import {TopBarComponent} from '../../../../app/core/component/top-bar.component/top-bar.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main-component',
  imports: [HomeComponent, TopBarComponent, RouterOutlet],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent {}

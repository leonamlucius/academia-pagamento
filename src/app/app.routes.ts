import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/components/home.component/home.component';
import { LoginComponent } from './features/auth/components/login.component/login.component';
import { homeGuard } from './core/guards/home-guard';
import { loginGuard } from './core/guards/login-guard';
import { ChartsComponent } from './features/home/components/charts.component/charts.component';
import { MainComponent } from './core/component/main.component/main.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  {
    path: 'login',
    component: LoginComponent,
    canActivate: [loginGuard],
  },
  {
    path: '',
    component: MainComponent,
    canActivate: [homeGuard],
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'charts', component: ChartsComponent },
    ],
  },
];

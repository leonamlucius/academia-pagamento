import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/components/home.component/home.component';
import { LoginComponent } from './features/auth/components/login.component/login.component';
import { homeGuard } from './core/guards/home-guard';
import { loginGuard } from './core/guards/login-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [homeGuard],
    canDeactivate: [loginGuard],
  },
  {
    path: 'login',
    component: LoginComponent,
  },
];

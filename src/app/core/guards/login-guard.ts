import { CanActivateFn, CanDeactivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth-service';
import { Router } from '@angular/router';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { HomeService } from '../../features/home/services/home-service';

export const loginGuard: CanDeactivateFn<any> = (route, state) => {
  const authService = inject(AuthService);
  const homeService = inject(HomeService);

  return authService.logout().pipe(
    map(() => true),
    catchError((error) => {
      console.error('Logout error:', error);
      homeService.atualizarEstado({ erro: 'Não foi possível sair. Tente novamente.' });
      return of(false);
    }),
  );
};

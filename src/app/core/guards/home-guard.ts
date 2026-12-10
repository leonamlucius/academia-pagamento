import { CanActivateFn } from '@angular/router';
import { map } from 'rxjs/operators';
import { inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth-service';
import { Router } from '@angular/router';

export const homeGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);

  const router = inject(Router);

  return authService.testJwt().pipe(
    map((isValid) => {
      if (!isValid) {
        router.navigate(['/login']);
        return false;
      }
      return true;
    }),
  );
};

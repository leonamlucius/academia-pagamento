import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { ToastService } from '../../../../shared/services/toast-service';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  providers: [],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  constructor(private authService: AuthService, private toastService: ToastService) {}

  public passwordVisible = false;

  public login(credentials: { email: string; password: string }): void {
    this.authService.login(credentials).subscribe();
  }

  public togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }
}

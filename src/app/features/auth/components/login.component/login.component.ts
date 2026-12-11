import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { FooterComponent } from '../../../../core/component/footer.component/footer.component';

@Component({
  selector: 'app-login',
  imports: [RouterLink, FooterComponent],
  providers: [],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  constructor(private authService: AuthService) {}

  public passwordVisible = false;

  public login(credentials: { email: string; password: string }): void {
    this.authService.login(credentials).subscribe();
  }

  public togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }
}

import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Mensalidade } from '../../home/services/home-service';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  private readonly url = `${environment.apiUrl}/users/login`;

  public login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(this.url, credentials, { withCredentials: true }).pipe(
      tap((response) => {
        console.log('Login response:', response);
        this.router.navigate(['/home']);
      }),
    );
  }
}

import { Injectable } from '@angular/core';
import { Observable, tap, BehaviorSubject } from 'rxjs';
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

  private readonly url = `${environment.apiUrl}/users`;

  private nameSubject = new BehaviorSubject<string | null>(null);

  public name$ = this.nameSubject.asObservable();

  public login(credentials: { email: string; password: string }): Observable<any> {
    return this.http
      .post<any>(`${this.url + '/login'}`, credentials, { withCredentials: true })
      .pipe(
        tap((response) => {
          console.log('Login response:', response);
          this.nameSubject.next(response.username);
          this.router.navigate(['/home']);
        }),
      );
  }

  public testJwt(): Observable<boolean> {
    return this.http.get<boolean>(`${this.url}/jwtTest`, { withCredentials: true });
  }

  public logout(): Observable<any> {
    return this.http.post<any>(`${this.url + '/logout'}`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.nameSubject.next(null);
      }),
    );
  }
}

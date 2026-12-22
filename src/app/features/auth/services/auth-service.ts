import { Injectable } from '@angular/core';
import { Observable, tap, BehaviorSubject, catchError, finalize } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../shared/services/toast-service';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private http: HttpClient,
    private router: Router,
    private toastService: ToastService,
  ) {}

  private readonly url = `${environment.apiUrl}/users`;

  private nameSubject = new BehaviorSubject<string | null>(null);

  public name$ = this.nameSubject.asObservable();

  public login(credentials: { email: string; password: string }): Observable<any> {
    if (!credentials.email || !credentials.password) {
      this.toastService.addToast('Erro', 'Email e senha são obrigatórios', 'error');
      throw new Error('Email and password are required');
    }
    return this.http.post<any>(`${this.url + '/login'}`, credentials).pipe(
      tap((response) => {
        console.log('Login response:', response);
        this.nameSubject.next(response.username);
        this.router.navigate(['/home']);
      }),
      catchError((error) => {
        this.toastService.addToast('Erro', 'Falha ao realizar login', 'error');
        throw error;
      }),
      finalize(() => {
        this.toastService.addToast('Sucesso', 'Login finalizado', 'success');
      }),
    );
  }

  public testJwt(): Observable<boolean> {
    return this.http.get<boolean>(`${this.url}/jwtTest`);
  }

  public logout(): Observable<any> {
    return this.http.post<any>(`${this.url + '/logout'}`, {}).pipe(
      tap(() => {
        this.nameSubject.next(null);
      }),
    );
  }
}

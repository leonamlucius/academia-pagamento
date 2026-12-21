import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, Observable, pipe } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class TopBarService {
  private readonly url = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  public info(): Observable<any> {
    return this.http.get<any>(`${this.url}/users/info`).pipe(
      catchError((error) => {
        console.error(error);
        throw error;
      }),
    );
  }
}

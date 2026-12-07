import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Mensalidade {
  id: number;
  aluno: string;
  vencimento: string;
  valor: number;
  contato: string | null;
  status: string | null;
}

export interface CriacaoMensalidade {
  aluno: string;
  vencimento: string;
  valor: number | string | null;
  contato: string;
}

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/mensalidades';

  private mensalidadeForaDaValidadeSubject = new BehaviorSubject<Mensalidade[]>([]);

  public mensalidadeForaDaValidade$ = this.mensalidadeForaDaValidadeSubject.asObservable();

  
  public listar(): Observable<Mensalidade[]> {
    return this.http.get<Mensalidade[]>(this.url);
  }

  public criar(mensalidade: CriacaoMensalidade): Observable<Mensalidade> {
    return this.http.post<Mensalidade>(this.url, mensalidade);
  }

  public getAllForaDaValidade(): Observable<Mensalidade[]> {
    return this.http
      .get<Mensalidade[]>(`${this.url}/fora-da-validade`)
      .pipe(tap((mensalidades) => this.mensalidadeForaDaValidadeSubject.next(mensalidades)));
  }

 
}

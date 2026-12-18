import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../../environments/environment';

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
  contato: string | null;
}

interface EstadoHome {
  dropdownOpen: number;
  foraDaValidade: Mensalidade[];
  mensalidades: Mensalidade[];
  carregando: boolean;
  carregado: boolean;
  salvando: boolean;
  erro: string;
  mensagem: string;
  searchQuery: string;
}

export interface HistoricoMensalidade {
  userId: number;
  quantPendente: number;
  quantAtrasada: number;
  quantPaga: number;
  createdAt: string;
}

function estadoInicial(): EstadoHome {
  return {
    dropdownOpen: 0,
    foraDaValidade: [],
    mensalidades: [],
    carregando: true,
    carregado: false,
    salvando: false,
    erro: '',
    mensagem: '',
    searchQuery: '',
  };
}

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}`;

  private mensalidadeForaDaValidadeSubject = new BehaviorSubject<Mensalidade[]>([]);
  private readonly estadoSubject = new BehaviorSubject<EstadoHome>(estadoInicial());
  private ultimaAtualizacao = 0;

  public mensalidadeForaDaValidade$ = this.mensalidadeForaDaValidadeSubject.asObservable();
  public readonly estado$ = this.estadoSubject.asObservable();

  public readonly mensalidadesFiltradas$ = this.estado$.pipe(
    map(({ mensalidades, searchQuery }) => {
      const busca = searchQuery.trim().toLocaleLowerCase('pt-BR');
      return mensalidades.filter((item) => item.aluno.toLocaleLowerCase('pt-BR').includes(busca));
    }),
  );
  public get estadoAtual(): Readonly<EstadoHome> {
    return this.estadoSubject.value;
  }

  public atualizarEstado(alteracoes: Partial<EstadoHome>): void {
    this.estadoSubject.next({ ...this.estadoSubject.value, ...alteracoes });
  }

  public iniciar(): void {
    this.ultimaAtualizacao++;
    this.estadoSubject.next(estadoInicial());
  }

  public atualizar(): void {
    const atualizacao = ++this.ultimaAtualizacao;
    this.atualizarEstado({ carregando: true, erro: '' });
    this.listar().subscribe({
      next: (mensalidades) => {
        if (atualizacao === this.ultimaAtualizacao) {
          this.atualizarEstado({ mensalidades, carregado: true, carregando: false });
        }
      },
      error: () => {
        if (atualizacao === this.ultimaAtualizacao) {
          this.atualizarEstado({
            erro: 'Não foi possível carregar as mensalidades. Verifique se a API está em execução e tente atualizar.',
            carregado: false,
            carregando: false,
          });
        }
      },
    });
  }

  public listar(): Observable<Mensalidade[]> {
    return this.http.get<Mensalidade[]>(this.url + '/api/mensalidades', { withCredentials: true });
  }

  public criar(mensalidade: CriacaoMensalidade): Observable<Mensalidade> {
    return this.http.post<Mensalidade>(this.url + '/api/mensalidades', mensalidade, {
      withCredentials: true,
    });
  }

  public getAllForaDaValidade(): Observable<Mensalidade[]> {
    return this.http
      .get<Mensalidade[]>(`${this.url}/api/mensalidades/fora-da-validade`, {
        withCredentials: true,
      })
      .pipe(
        tap((mensalidades) => {
          this.mensalidadeForaDaValidadeSubject.next(mensalidades);
          this.atualizarEstado({ foraDaValidade: mensalidades });
        }),
      );
  }

  public delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/api/mensalidades/${id}`, { withCredentials: true });
  }

  public history(): Observable<any> {
    return this.http
      .get<HistoricoMensalidade[]>(`${this.url}/history`, { withCredentials: true })
      .pipe(
        catchError((error) => {
          console.error('Erro ao buscar histórico:', error);
          return of([]);
        }),
      );
  }
}

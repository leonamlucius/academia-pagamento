import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Mensalidade } from '../models/mensalidade';
import { CriacaoMensalidade } from '../models/criacao-mensalidade';

@Injectable({
  providedIn: 'root',
})
export class ModalEditService {
  constructor(private http: HttpClient) {}
  private showModalSubject = new BehaviorSubject<boolean>(false);

  public showModal$ = this.showModalSubject.asObservable();

  public mensalidadeSubject = new BehaviorSubject<Mensalidade | null>(null);

  public mensalidade$ = this.mensalidadeSubject.asObservable();

  public toggleModal() {
    this.showModalSubject.next(!this.showModalSubject.value);
  }

  public setMensalidade(mensalidade: Mensalidade | null) {
    this.mensalidadeSubject.next(mensalidade);
  }

  public editarMensalidade(mensalidade: Mensalidade): Observable<Mensalidade> {
    const CriacaoMensalidade: CriacaoMensalidade = {
      aluno: mensalidade.aluno,
      valor: mensalidade.valor,
      vencimento: mensalidade.vencimento,
      contato: mensalidade.contato,
    };
    return this.http.patch<Mensalidade>(`/api/mensalidades/${mensalidade.id}`, CriacaoMensalidade);
  }
}

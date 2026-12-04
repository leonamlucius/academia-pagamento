import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Mensalidade {
  id: number;
  aluno: string;
  vencimento: string;
  valor: number;
  recebido: number;
  status: 'PENDENTE' | 'PARCIAL' | 'PAGA' | 'ATRASADA';
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly http = inject(HttpClient);
  private eventoPendente: { mensalidadeId: number; tipo: string; valor: number; id: string } | null = null;

  protected readonly mensalidades = signal<Mensalidade[]>([]);
  protected readonly carregando = signal(true);
  protected readonly carregado = signal(false);
  protected readonly salvando = signal(false);
  protected readonly erro = signal('');
  protected readonly mensagem = signal('');
  protected readonly selecionada = signal<Mensalidade | null>(null);
  protected readonly totalRecebido = computed(() =>
    this.mensalidades().reduce((total, item) => total + item.recebido, 0),
  );
  protected readonly emAberto = computed(() =>
    this.mensalidades().filter((item) => item.status !== 'PAGA').length,
  );
  protected readonly atrasadas = computed(() =>
    this.mensalidades().filter((item) => item.status === 'ATRASADA').length,
  );
  protected readonly formulario = new FormGroup({
    aluno: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
    vencimento: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(9999999999.99)]),
  });
  protected readonly eventoForm = new FormGroup({
    tipo: new FormControl<'PAGAMENTO' | 'ESTORNO'>('PAGAMENTO', { nonNullable: true }),
    valor: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(9999999999.99)]),
  });

  constructor() {
    this.atualizar();
  }

  protected atualizar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.http.get<Mensalidade[]>('/api/mensalidades').subscribe({
      next: (dados) => {
        this.mensalidades.set(dados);
        this.carregado.set(true);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as mensalidades. Verifique se a API está em execução e tente atualizar.');
        this.carregado.set(false);
        this.carregando.set(false);
      },
    });
  }

  protected criar(): void {
    if (this.formulario.invalid || !this.formulario.controls.aluno.value.trim() || this.salvando()) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.salvando.set(true);
    this.erro.set('');
    this.mensagem.set('');
    this.http.post('/api/mensalidades', this.formulario.getRawValue()).subscribe({
      next: () => {
        this.formulario.reset();
        this.salvando.set(false);
        this.mensagem.set('Mensalidade cadastrada com sucesso.');
        this.atualizar();
      },
      error: (error: HttpErrorResponse) => this.falhou(error),
    });
  }

  protected selecionar(item: Mensalidade): void {
    this.selecionada.set(item);
    this.eventoForm.reset({ tipo: 'PAGAMENTO', valor: Math.max(0, item.valor - item.recebido) || null });
    this.erro.set('');
    this.mensagem.set('');
  }

  protected registrar(): void {
    const item = this.selecionada();
    const { tipo, valor } = this.eventoForm.getRawValue();
    if (!item || this.eventoForm.invalid || valor === null || this.salvando()) {
      this.eventoForm.markAllAsTouched();
      return;
    }
    if (!this.eventoPendente || this.eventoPendente.mensalidadeId !== item.id
        || this.eventoPendente.tipo !== tipo || this.eventoPendente.valor !== valor) {
      this.eventoPendente = { mensalidadeId: item.id, tipo, valor, id: crypto.randomUUID() };
    }
    this.salvando.set(true);
    this.erro.set('');
    this.mensagem.set('');
    this.http.post(`/api/mensalidades/${item.id}/eventos-simulados`, {
      id: this.eventoPendente.id, tipo, valor,
    }).subscribe({
      next: () => {
        this.eventoPendente = null;
        this.salvando.set(false);
        this.selecionada.set(null);
        this.mensagem.set('Evento simulado registrado com sucesso.');
        this.atualizar();
      },
      error: (error: HttpErrorResponse) => this.falhou(error),
    });
  }

  private falhou(error: HttpErrorResponse): void {
    this.salvando.set(false);
    this.erro.set(error.status === 400
      ? 'Confira os dados: use valores com até duas casas decimais e não estorne mais que o total recebido.'
      : 'Não foi possível confirmar a operação. Atualize a lista antes de tentar novamente.');
  }
}

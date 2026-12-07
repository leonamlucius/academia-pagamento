import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Mensalidade {
  id: number;
  aluno: string;
  vencimento: string;
  valor: number;
  contato: string | null;
  status: string | null;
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

  protected readonly mensalidades = signal<Mensalidade[]>([]);
  protected readonly carregando = signal(true);
  protected readonly carregado = signal(false);
  protected readonly salvando = signal(false);
  protected readonly erro = signal('');
  protected readonly mensagem = signal('');
  protected readonly formulario = new FormGroup({
    aluno: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    contato: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(255)] }),
    vencimento: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(9999999999.99),
    ]),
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
        this.erro.set(
          'Não foi possível carregar as mensalidades. Verifique se a API está em execução e tente atualizar.',
        );
        this.carregado.set(false);
        this.carregando.set(false);
      },
    });
  }

  protected criar(): void {
    if (
      this.formulario.invalid ||
      !this.formulario.controls.aluno.value.trim() ||
      this.salvando()
    ) {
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

  private falhou(error: HttpErrorResponse): void {
    this.salvando.set(false);
    this.erro.set(
      error.status === 400
        ? 'Confira os dados: informe aluno, vencimento e valor positivo com até duas casas decimais.'
        : 'Não foi possível confirmar a operação. Atualize a lista antes de tentar novamente.',
    );
  }
}

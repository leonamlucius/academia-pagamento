import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgxMaskDirective } from 'ngx-mask';
import { HomeService, Mensalidade } from '../../services/home-service';
import { NotificationDropdownService } from '../../services/notification-dropdown-service';
import { NotificationDropdownComponent } from '../notification-dropdown-component/notification-dropdown-component';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    NgxMaskDirective,
    NotificationDropdownComponent,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly homeService = inject(HomeService);
  protected readonly notificationDropdownService = inject(NotificationDropdownService);

  protected readonly foraDaValidade = signal<Mensalidade[]>([]);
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
    valor: new FormControl<number | string | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(9999999999.99),
    ]),
  });

  constructor() {
    this.atualizar();
  }

  ngOnInit(): void {
    this.homeService.getAllForaDaValidade().subscribe({
      next: (dados) => {
        this.foraDaValidade.set(dados);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as mensalidades fora da validade.');
      },
    });

    this.notificationDropdownService.mensalidadeScroll$.subscribe({
      next: (id) => {
        if (id) {
          const element = document.getElementById(`mensalidade-${id}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            element.classList.add('marked');
            setTimeout(() => element.classList.remove('marked'), 3000);
          }
        }
      },
    });
  }

  protected atualizar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.homeService.listar().subscribe({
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
    this.homeService.criar(this.formulario.getRawValue()).subscribe({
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

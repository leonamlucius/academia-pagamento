import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgxMaskDirective } from 'ngx-mask';
import { HomeService} from '../../services/home-service';
import { NotificationDropdownService } from '../../services/notification-dropdown-service';
import { NotificationDropdownComponent } from '../notification-dropdown.component/notification-dropdown.component';
import { ModalEditComponent } from '../modal-edit.component/modal-edit.component';
import { ModalEditService } from '../../services/modal-edit-service';
import { DeleteService } from '../../services/delete-service';
import { DeleteComponent } from '../delete.component/delete.component';
import { AuthService } from '../../../auth/services/auth-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { catchError, of, tap } from 'rxjs';
import { HistoricoMensalidade } from '../../models/historico-mensalidade';
import { Mensalidade } from '../../models/mensalidade';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    AsyncPipe,
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    NgxMaskDirective,
    NotificationDropdownComponent,
    ModalEditComponent,
    DeleteComponent,
    BaseChartDirective,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'fecharDropdown($event)',
    '(document:keydown.escape)': 'profileMenuOpen = false',
  },
})
export class HomeComponent implements OnInit {
  protected readonly homeService = inject(HomeService);
  protected readonly notificationDropdownService = inject(NotificationDropdownService);
  protected readonly modalEditService = inject(ModalEditService);
  protected readonly deleteService = inject(DeleteService);
  protected readonly authService = inject(AuthService);

  protected profileMenuOpen = false;

  private readonly cdr = inject(ChangeDetectorRef);

  protected graficos: Record<string, ChartData<'line'>> = {};
  private readonly destroyRef = inject(DestroyRef);

  public stats = [
    {
      title: 'Mensalidades',
      value: `mensalidade`,
      icon: 'bi bi-person-arms-up',
      color: '#abc9a5',
      fontColor: '#3f5a3a',
    },

    {
      title: 'Pendentes',
      value: `pendente`,
      icon: 'bi bi-hourglass-split',
      color: '#ebb93c',
      fontColor: '#8a6100',
    },

    {
      title: 'Atrasadas',
      value: `atrasada`,
      icon: 'bi bi-alarm-fill',
      color: '#e65959',
      fontColor: '#570d0d',
    },

    {
      title: 'Pagas',
      value: `paga`,
      icon: 'bi bi-check-circle-fill',
      color: '#3eac6a',
      fontColor: '#12532c',
    },
  ];
  public name = '';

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

  public historico: HistoricoMensalidade[] = [];

  constructor() {
    this.homeService.iniciar();
    this.atualizar();
  }

  ngOnInit(): void {
    this.homeService.getAllForaDaValidade().subscribe({
      error: () => {
        this.homeService.atualizarEstado({
          erro: 'Não foi possível carregar as mensalidades fora da validade.',
        });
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

    this.homeService.history().subscribe({
      next: (historico: HistoricoMensalidade[]) => {
        const meses = [...new Set(historico.map((item) => item.createdAt))].sort();

        const cores: Record<string, string> = {
          PENDENTE: '#ebb93c',
          ATRASADA: '#e65959',
          PAGA: '#3eac6a',
        };

        for (const status of Object.keys(cores)) {
          this.graficos[status.toLowerCase()] = {
            labels: meses,
            datasets: [
              {
                data: meses.map((mes) => {
                  const registro = historico.find((item) => item.createdAt === mes);

                  if (!registro) return null;
                  if (status === 'PENDENTE') return registro.quantPendente;
                  if (status === 'ATRASADA') return registro.quantAtrasada;
                  if (status === 'PAGA') return registro.quantPaga;
                  return null;
                }),
                borderColor: cores[status],
                borderWidth: 2,
                tension: 0.3,
                spanGaps: false,
              },
            ],
          };
        }

        this.cdr.markForCheck();
      },
      error: (erro) => console.error('Erro ao buscar histórico:', erro),
    });
  }

  protected readonly opcoesHistorico: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: { display: false },
      y: { display: false },
    },
    elements: {
      point: { radius: 0 },
    },
  };
  public countStats = (value: string): string => {
    const estado = this.homeService.estadoAtual;
    if (!estado.carregado) {
      return '0 cadastradas ao total';
    }
    if (value === 'mensalidade') {
      return estado.mensalidades.length + ' cadastradas ao total';
    }
    return (
      estado.mensalidades.filter((m) => m.status === value.toUpperCase()).length +
      ' cadastradas ao total'
    );
  };
  protected readonly valorNumerico = (valor: unknown): number | null => {
    if (typeof valor === 'number') {
      return Number.isFinite(valor) ? valor : null;
    }

    if (typeof valor !== 'string' || !/^\d+(\.\d{0,2})?$/.test(valor)) {
      return null;
    }

    return Number(valor);
  };
  public editar(item: Mensalidade): void {
    this.modalEditService.setMensalidade(item);
    this.modalEditService.toggleModal();
  }

  public deletar(id: number): void {
    this.deleteService.setDeleteId(id);
    this.deleteService.toggleShow();
  }

  public toggleDropdown(id: number): void {
    this.homeService.atualizarEstado({
      dropdownOpen: this.homeService.estadoAtual.dropdownOpen === id ? 0 : id,
    });
  }

  public fecharDropdown(event: MouseEvent): void {
    if (!(event.target instanceof Element && event.target.closest('[data-profile-menu]'))) {
      this.profileMenuOpen = false;
    }
    if (
      this.homeService.estadoAtual.dropdownOpen !== 0 &&
      !(event.target instanceof Element && event.target.closest('[data-mensalidade-dropdown]'))
    ) {
      this.homeService.atualizarEstado({ dropdownOpen: 0 });
    }
  }
  protected atualizar(): void {
    this.homeService.atualizar();
  }

  protected criar(): void {
    if (
      this.formulario.invalid ||
      !this.formulario.controls.aluno.value.trim() ||
      this.homeService.estadoAtual.salvando
    ) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.homeService.atualizarEstado({ salvando: true, erro: '', mensagem: '' });
    this.homeService.criar(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.formulario.reset();
        this.homeService.atualizarEstado({
          salvando: false,
          mensagem: 'Mensalidade cadastrada com sucesso.',
        });
        this.atualizar();
      },
      error: (error: HttpErrorResponse) => this.falhou(error),
    });
  }

  private falhou(error: HttpErrorResponse): void {
    this.homeService.atualizarEstado({
      salvando: false,
      erro:
        error.status === 400
          ? 'Confira os dados: informe aluno, vencimento e valor positivo com até duas casas decimais.'
          : 'Não foi possível confirmar a operação. Atualize a lista antes de tentar novamente.',
    });
  }

  public searchMensalidade(query: string): void {
    this.homeService.atualizarEstado({ searchQuery: query });
  }
}

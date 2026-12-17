import { AsyncPipe } from '@angular/common';
import { Component, inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { catchError, map, of } from 'rxjs';
import { HomeService } from '../../services/home-service';

@Component({
  selector: 'app-charts.component',
  imports: [AsyncPipe, BaseChartDirective],
  templateUrl: './charts.component.html',
  styleUrl: './charts.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ChartsComponent {
  private readonly homeService = inject(HomeService);

  protected readonly opcoesMensalidades: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { enabled: true },
    },
  };

  protected readonly opcoesMensalidadesValores: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: true, text: 'Valores das mensalidades por status ' },
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${this.formataValor(context.parsed)}`,
        },
      },
    },
  };

  protected readonly totalMensalidades$ = this.homeService.listar().pipe(
    map((mensalidades) => {
      const dados: ChartData<'bar'> = {
        labels: ['Mensalidades'],
        datasets: [
          {
            label: 'Pendentes',
            data: [mensalidades.filter((m) => m.status === 'PENDENTE').length],
            backgroundColor: '#ebb93c',
          },
          {
            label: 'Atrasadas',
            data: [mensalidades.filter((m) => m.status === 'ATRASADA').length],
            backgroundColor: '#e65959',
          },
          {
            label: 'Pagas',
            data: [mensalidades.filter((m) => m.status === 'PAGA').length],
            backgroundColor: '#3eac6a',
          },
        ],
      };

      return { dados, erro: '' };
    }),
    catchError(() => of({ dados: null, erro: 'Não foi possível carregar as mensalidades.' })),
  );

  protected readonly totalMensalidadesValores$ = this.homeService.listar().pipe(
    map((mensalidades) => {
      const dados: ChartData<'pie'> = {
        labels: ['Pendentes', 'Atrasadas', 'Pagas'],
        datasets: [
          {
            data: [
              mensalidades
                .filter((m) => m.status === 'PENDENTE')
                .reduce((acc, m) => acc + m.valor, 0),
              mensalidades
                .filter((m) => m.status === 'ATRASADA')
                .reduce((acc, m) => acc + m.valor, 0),
              mensalidades.filter((m) => m.status === 'PAGA').reduce((acc, m) => acc + m.valor, 0),
            ],
            backgroundColor: ['#ebb93c', '#e65959', '#3eac6a'],
            borderColor: '#ffffff',
            borderWidth: 2,
          },
        ],
      };

      return { dados, erro: '' };
    }),
    catchError(() => of({ dados: null, erro: 'Não foi possível carregar as mensalidades.' })),
  );

  public formataValor(valor: number): string {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
}

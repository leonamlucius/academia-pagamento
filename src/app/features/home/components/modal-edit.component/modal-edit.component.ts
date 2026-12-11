import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { Mensalidade } from '../../services/home-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ModalEditService } from '../../services/modal-edit-service';
import { AsyncPipe } from '@angular/common';
import { NgxMaskDirective } from 'ngx-mask';
import { HomeService } from '../../services/home-service';

@Component({
  selector: 'app-modal-edit-component',
  imports: [AsyncPipe, ReactiveFormsModule, NgxMaskDirective],
  templateUrl: './modal-edit.component.html',
  styleUrls: ['./modal-edit.component.scss']  ,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalEditComponent {
  protected readonly modalEditService = inject(ModalEditService);
  protected readonly homeService = inject(HomeService);
  protected readonly formulario = new FormGroup({
    aluno: new FormControl('', { nonNullable: true }),
    contato: new FormControl('', { nonNullable: true }),
    vencimento: new FormControl('', { nonNullable: true }),
    valor: new FormControl<number | null>(null),
  });

  constructor() {
    this.modalEditService.mensalidade$.pipe(takeUntilDestroyed()).subscribe((mensalidade) => {
      this.formulario.reset({
        aluno: mensalidade?.aluno ?? '',
        contato: mensalidade?.contato ?? '',
        vencimento: mensalidade?.vencimento ?? '',
        valor: mensalidade?.valor ?? null,
      });
    });
  }

  protected readonly valorNumerico = (valor: unknown): number | null => {
    if (typeof valor === 'number') {
      return Number.isFinite(valor) ? valor : null;
    }

    if (typeof valor !== 'string' || !/^\d+(\.\d{0,2})?$/.test(valor)) {
      return null;
    }

    return Number(valor);
  };

  public editarMensalidade() {
    const mensalidade = this.modalEditService.mensalidadeSubject.value;
    const valores = this.formulario.getRawValue();

    if (!mensalidade || typeof valores.valor !== 'number' || !Number.isFinite(valores.valor)) {
      console.error('Selecione uma mensalidade e informe um valor válido.');
      return;
    }

    this.modalEditService
      .editarMensalidade({
        ...mensalidade,
        ...valores,
        valor: valores.valor,
      })
      .subscribe({
        next: () => {
          this.modalEditService.toggleModal();
          this.homeService.atualizar();
        },
        error: (erro) => console.error('Erro ao editar mensalidade:', erro),
      });
  }
}

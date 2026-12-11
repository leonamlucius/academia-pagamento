import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideEnvironmentNgxMask } from 'ngx-mask';

import { ModalEditComponent } from './modal-edit.component';
import { ModalEditService } from '../../services/modal-edit-service';

describe('ModalEditComponent', () => {
  let fixture: ComponentFixture<ModalEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalEditComponent],
      providers: [provideHttpClient(), provideEnvironmentNgxMask()],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalEditComponent);
    await fixture.whenStable();
  });

  it('preenche e atualiza os campos com a mensalidade selecionada', () => {
    const service = TestBed.inject(ModalEditService);
    service.setMensalidade({
      id: 1,
      aluno: 'Aluno teste',
      contato: null,
      vencimento: '2026-12-10',
      valor: 100,
      status: 'PENDENTE',
    });
    service.toggleModal();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector<HTMLInputElement>('#edit-aluno')?.value).toBe('Aluno teste');
    expect(element.querySelector<HTMLInputElement>('#edit-contato')?.value).toBe('');
    expect(element.querySelector<HTMLInputElement>('#edit-vencimento')?.value).toBe('2026-12-10');
    expect(element.querySelector<HTMLInputElement>('#edit-valor')?.value).toBe('R$ 100');

    const aluno = element.querySelector<HTMLInputElement>('#edit-aluno')!;
    aluno.value = 'Alteração não salva';
    aluno.dispatchEvent(new Event('input'));

    service.setMensalidade({
      id: 2,
      aluno: 'Outro aluno',
      contato: '11999999999',
      vencimento: '2026-12-20',
      valor: 75,
      status: null,
    });
    fixture.detectChanges();
    expect(element.querySelector<HTMLInputElement>('#edit-aluno')?.value).toBe('Outro aluno');
    expect(element.querySelector<HTMLInputElement>('#edit-contato')?.value).toBe('(11) 99999-9999');
    expect(element.querySelector<HTMLInputElement>('#edit-valor')?.value).toBe('R$ 75');

    service.setMensalidade(null);
    fixture.detectChanges();
    expect(element.querySelector('#edit-aluno')).toBeNull();
    expect(element.textContent).toContain('Nenhuma mensalidade selecionada');
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

describe('Dashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('exibe mensalidades e registra pagamento simulado', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([
      { id: 1, aluno: 'Aluno teste', vencimento: '2026-12-10', valor: 100, recebido: 40, status: 'PARCIAL' },
    ]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Aluno teste');
    expect(element.textContent).toContain('PARCIAL');

    element.querySelector<HTMLButtonElement>('.text-button')!.click();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('[aria-labelledby="evento-title"] .submit')!.click();
    const request = http.expectOne('/api/mensalidades/1/eventos-simulados');
    expect(request.request.body).toEqual({ id: expect.any(String), tipo: 'PAGAMENTO', valor: 60 });
    request.flush(null);
    http.expectOne('/api/mensalidades').flush([
      { id: 1, aluno: 'Aluno teste', vencimento: '2026-12-10', valor: 100, recebido: 100, status: 'PAGA' },
    ]);
    fixture.detectChanges();
    expect(element.textContent).toContain('PAGA');
    http.verify();
  });

  it('mostra erro quando a API não está disponível, sem exibir totais como zero', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush('Erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    expect(element.querySelector('.stat strong')?.textContent).toContain('—');
    http.verify();
  });

  it('cadastra uma mensalidade e atualiza a lista', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const preencher = (selector: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    preencher('#aluno', 'Aluno teste');
    preencher('#vencimento', '2026-12-10');
    preencher('#valor', '100');
    element.querySelector<HTMLButtonElement>('#nova-mensalidade .submit')!.click();
    const request = http.expectOne('/api/mensalidades');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ aluno: 'Aluno teste', vencimento: '2026-12-10', valor: 100 });
    request.flush(null);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Mensalidade cadastrada');
    http.verify();
  });
});

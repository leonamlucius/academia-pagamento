import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { HomeComponent } from './home.component';

describe('Dashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideEnvironmentNgxMask()],
    });
  });

  it('exibe mensalidades cadastradas', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([
      { id: 1, aluno: 'Aluno teste', contato: 'Contato teste', vencimento: '2026-12-10', valor: 100 },
    ]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Aluno teste');
    expect(element.textContent).toContain('Contato teste');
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
    preencher('#contato', '11999999999');
    preencher('#vencimento', '2026-12-10');
    preencher('#valor', '100');
    element.querySelector<HTMLButtonElement>('#nova-mensalidade .submit')!.click();
    const request = http.expectOne('/api/mensalidades');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ aluno: 'Aluno teste', contato: '11999999999', vencimento: '2026-12-10', valor: '100.00' });
    request.flush(null);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Mensalidade cadastrada');
    http.verify();
  });
});

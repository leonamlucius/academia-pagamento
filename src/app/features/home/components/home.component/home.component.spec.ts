import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { isObservable } from 'rxjs';
import { vi } from 'vitest';
import { HomeComponent } from './home.component';
import { HomeService } from '../../services/home-service';
import { loginGuard } from '../../../../core/guards/login-guard';
import { LoginComponent } from '../../../auth/components/login.component/login.component';
import { environment } from '../../../../../environments/environment.development';

describe('Dashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEnvironmentNgxMask(),
      ],
    });
  });

  it('faz logout pelo guard antes de abrir o login', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'home', component: HomeComponent, canDeactivate: [loginGuard] },
          { path: 'login', component: LoginComponent },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEnvironmentNgxMask(),
      ],
    });

    const harness = await RouterTestingHarness.create('/home');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);
    harness.detectChanges();

    const element = harness.routeNativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.profile-menu-toggle')!.click();
    harness.detectChanges();
    element.querySelector<HTMLAnchorElement>('.profile-menu-dropdown a')!.click();

    let logout = http.match(`${environment.apiUrl}/users/logout`);
    await vi.waitFor(() => {
      if (logout.length === 0) logout = http.match(`${environment.apiUrl}/users/logout`);
      expect(logout.length).toBe(1);
    });
    expect(TestBed.inject(Router).url).toBe('/home');
    logout[0].flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/login'));
    http.verify();
  });

  it('exibe mensalidades cadastradas', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne('/api/mensalidades')
      .flush([
        {
          id: 1,
          aluno: 'Aluno teste',
          contato: 'Contato teste',
          vencimento: '2026-12-10',
          valor: 100,
        },
      ]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);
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
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível carregar',
    );
    expect(element.querySelector('.stat strong')?.textContent).toContain('—');
    http.verify();
  });

  it('abre o modal com os dados da mensalidade escolhida', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne('/api/mensalidades')
      .flush([
        {
          id: 1,
          aluno: 'Aluno teste',
          contato: null,
          vencimento: '2026-12-10',
          valor: 100,
          status: 'PENDENTE',
        },
      ]);
    fixture.detectChanges();

    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);
    const element = fixture.nativeElement as HTMLElement;
    const editar = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find(
      (button) => button.textContent?.trim() === 'Editar',
    );
    expect(editar).toBeTruthy();
    editar!.click();
    fixture.detectChanges();

    expect(element.querySelector<HTMLInputElement>('#edit-aluno')?.value).toBe('Aluno teste');
    expect(element.querySelector<HTMLInputElement>('#edit-valor')?.value).toBe('R$ 100');
    http.verify();
  });

  it('fecha o menu ao clicar na tela ou em uma ação e alterna entre mensalidades', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([
      {
        id: 1,
        aluno: 'Aluno 1',
        contato: null,
        vencimento: '2026-12-10',
        valor: 100,
        status: 'PENDENTE',
      },
      {
        id: 2,
        aluno: 'Aluno 2',
        contato: null,
        vencimento: '2026-12-10',
        valor: 100,
        status: 'PENDENTE',
      },
    ]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);

    const element = fixture.nativeElement as HTMLElement;
    const botoes = element.querySelectorAll<HTMLButtonElement>('[data-mensalidade-dropdown]');
    const menus = element.querySelectorAll<HTMLElement>('.dropdown-menu');
    botoes[0].click();
    fixture.detectChanges();
    expect(menus[0].classList.contains('show')).toBe(true);

    botoes[1].querySelector('i')!.click();
    fixture.detectChanges();
    expect(menus[0].classList.contains('show')).toBe(false);
    expect(menus[1].classList.contains('show')).toBe(true);

    document.body.click();
    fixture.detectChanges();
    expect(menus[1].classList.contains('show')).toBe(false);

    botoes[0].click();
    fixture.detectChanges();
    menus[0].querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    expect(menus[0].classList.contains('show')).toBe(false);
    expect(element.querySelector('#edit-aluno')).not.toBeNull();
    http.verify();
  });

  it('abre e fecha o menu de perfil e oferece a saída', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);

    const element = fixture.nativeElement as HTMLElement;
    const botao = element.querySelector<HTMLButtonElement>('.profile-menu-toggle')!;
    expect(botao.getAttribute('aria-expanded')).toBe('false');
    botao.click();
    fixture.detectChanges();
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    expect(
      element.querySelector<HTMLAnchorElement>('.profile-menu-dropdown a')?.getAttribute('href'),
    ).toBe('/login');

    document.body.click();
    fixture.detectChanges();
    expect(element.querySelector('.profile-menu-dropdown')).toBeNull();

    botao.click();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(element.querySelector('.profile-menu-dropdown')).toBeNull();
    http.verify();
  });

  it('só permite sair da home após o logout responder com sucesso', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    const router = TestBed.inject(Router);
    const verificarSaida = () =>
      TestBed.runInInjectionContext(() =>
        loginGuard(
          fixture.componentInstance,
          router.routerState.root.snapshot,
          router.routerState.snapshot,
          router.routerState.snapshot,
        ),
      );

    const falha = verificarSaida();
    if (!isObservable(falha)) throw new Error('O guard deve aguardar o logout');
    let permitiuSaida: boolean | undefined;
    falha.subscribe((resultado) => {
      permitiuSaida = resultado === true;
    });
    http
      .expectOne(`${environment.apiUrl}/users/logout`)
      .flush('Erro', { status: 500, statusText: 'Erro' });
    expect(permitiuSaida).toBe(false);
    expect(TestBed.inject(HomeService).estadoAtual.erro).toContain('Não foi possível sair');

    const sucesso = verificarSaida();
    if (!isObservable(sucesso)) throw new Error('O guard deve aguardar o logout');
    sucesso.subscribe((resultado) => {
      permitiuSaida = resultado === true;
    });
    const logout = http.expectOne(`${environment.apiUrl}/users/logout`);
    expect(logout.request.method).toBe('POST');
    expect(logout.request.withCredentials).toBe(true);
    logout.flush(null, { status: 204, statusText: 'No Content' });
    expect(permitiuSaida).toBe(true);
    http.verify();
  });

  it('cadastra uma mensalidade e atualiza a lista', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);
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
    expect(request.request.body).toEqual({
      aluno: 'Aluno teste',
      contato: '11999999999',
      vencimento: '2026-12-10',
      valor: 100,
    });
    request.flush(null);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Mensalidade cadastrada',
    );
    http.verify();
  });

  it('atualiza a lista compartilhada após editar uma mensalidade', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    const mensalidade = {
      id: 1,
      aluno: 'Aluno inicial',
      contato: null,
      vencimento: '2026-12-10',
      valor: 100,
      status: 'PENDENTE',
    };
    http.expectOne('/api/mensalidades').flush([mensalidade]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);

    const element = fixture.nativeElement as HTMLElement;
    Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
      .find((button) => button.textContent?.trim() === 'Editar')!
      .click();
    fixture.detectChanges();
    const aluno = element.querySelector<HTMLInputElement>('#edit-aluno')!;
    aluno.value = 'Aluno atualizado';
    aluno.dispatchEvent(new Event('input'));
    Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
      .find((button) => button.textContent?.trim() === 'Salvar')!
      .click();

    const edicao = http.expectOne('/api/mensalidades/1');
    expect(edicao.request.method).toBe('PATCH');
    expect(edicao.request.body.aluno).toBe('Aluno atualizado');
    edicao.flush({ ...mensalidade, aluno: 'Aluno atualizado' });
    const atualizacao = http.expectOne('/api/mensalidades');
    atualizacao.flush([{ ...mensalidade, aluno: 'Aluno atualizado' }]);
    fixture.detectChanges();

    expect(element.querySelector('tbody')?.textContent).toContain('Aluno atualizado');
    expect(TestBed.inject(HomeService).estadoAtual.mensalidades[0].aluno).toBe('Aluno atualizado');
    http.verify();
  });

  it('mostra erro quando uma atualização solicitada por outro componente falha', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/mensalidades').flush([]);
    fixture.detectChanges();
    http.expectOne('/api/mensalidades/fora-da-validade').flush([]);

    TestBed.inject(HomeService).atualizar();
    http.expectOne('/api/mensalidades').flush('Erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível carregar',
    );
    expect(element.querySelector('.stat strong')?.textContent).toContain('—');
    http.verify();
  });

  it('mantém o resultado mais recente quando as consultas terminam fora de ordem', () => {
    const service = TestBed.inject(HomeService);
    const http = TestBed.inject(HttpTestingController);
    service.atualizar();
    service.atualizar();

    const requisicoes = http.match('/api/mensalidades');
    expect(requisicoes.length).toBe(2);
    requisicoes[1].flush([
      {
        id: 2,
        aluno: 'Mais recente',
        contato: null,
        vencimento: '2026-12-10',
        valor: 100,
        status: 'PENDENTE',
      },
    ]);
    requisicoes[0].flush([
      {
        id: 1,
        aluno: 'Desatualizado',
        contato: null,
        vencimento: '2026-12-10',
        valor: 100,
        status: 'PENDENTE',
      },
    ]);

    expect(service.estadoAtual.mensalidades[0].aluno).toBe('Mais recente');
    expect(service.estadoAtual.carregando).toBe(false);
    http.verify();
  });
});

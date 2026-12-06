# Academia Financeiro

Protótipo local de cadastro e listagem de mensalidades com Angular 21 e Spring Boot. Não emite boletos ou Pix, não processa pagamentos e não recebe webhooks. Não use dados reais nem exponha a API na internet: ela não tem autenticação e aceita requisições sem CSRF.

## Executar

Requisitos: Java 17 e Node.js compatível com Angular 21. O Maven é instalado pelo wrapper na primeira execução.

Em um terminal:

```powershell
cd academia-pagamento-api
.\mvnw.cmd spring-boot:run
```

Em outro terminal, na raiz do projeto:

```powershell
npm install
npm start
```

Abra http://localhost:4200. O servidor Angular encaminha `/api` para a API local em `127.0.0.1:8080`. Os dados persistem no banco H2 em `academia-pagamento-api/data/` quando a API é executada a partir dessa pasta.

A rota `/home` apresenta a dashboard; a raiz redireciona para ela. A rota `/login` é uma prévia: o login ainda não autentica usuários e não protege a API.

## Como usar

Na dashboard, informe aluno, vencimento, valor e, opcionalmente, contato. As mensalidades cadastradas aparecem na lista. A API oferece `GET /api/mensalidades` e `POST /api/mensalidades`:

```http
POST /api/mensalidades
Content-Type: application/json

{"aluno":"Aluno exemplo","contato":"Contato exemplo","vencimento":"2026-12-20","valor":100.00}
```

A tabela de eventos da migração inicial permanece no banco para preservar dados existentes e o histórico do Flyway, mas não é utilizada pela aplicação.

## Testes

```powershell
npm test -- --watch=false
cd academia-pagamento-api
.\mvnw.cmd test
```

## Estrutura da API

O pacote `controller` recebe as requisições HTTP; `service` contém as regras de negócio; `repository` usa Spring Data JPA; e `model` define a entidade. O Flyway continua responsável pelo esquema do banco.

## Antes de usar em produção

É necessário escolher um PSP e implementar emissão e consulta de cobranças, webhook HTTPS com autenticação conforme a documentação do provedor, idempotência por identificador efetivo da transação, conciliação, tratamento de eventos fora de ordem e falhas, créditos e estornos vinculados ao pagamento original. Também são necessários autenticação/autorização, proteção CSRF, auditoria, banco apropriado, backups e adequação à LGPD.

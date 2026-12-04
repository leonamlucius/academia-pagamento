# Academia Financeiro

Protótipo local de gestão de mensalidades com Angular 21 e Spring Boot. É uma **simulação**: não emite boleto ou Pix, não se conecta a banco, não recebe webhooks reais e não libera catracas. Não use dados reais nem exponha a API na internet: ela não tem autenticação e aceita requisições sem CSRF.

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

Na dashboard, cadastre uma mensalidade e selecione **Simular** na lista para registrar pagamentos e estornos fictícios. Pagamentos parciais deixam a mensalidade parcial; pagamentos iguais ou superiores ao valor a marcam como paga. Estornos reduzem o valor recebido e não podem superá-lo. Valores excedentes são registrados no recebido, mas **não são transferidos automaticamente como crédito**.

Os eventos simulados têm UUID único. Reenviar o mesmo ID com os mesmos dados não duplica o lançamento; reutilizá-lo com outros dados é um conflito. Exemplos de API:

```http
POST /api/mensalidades
Content-Type: application/json

{"aluno":"Aluno exemplo","vencimento":"2026-12-20","valor":100.00}
```

```http
POST /api/mensalidades/1/eventos-simulados
Content-Type: application/json

{"id":"c3bb6d87-892a-4f66-93eb-334441fb86ca","tipo":"PAGAMENTO","valor":100.00}
```

Use `ESTORNO` para simular uma devolução. Os IDs são exemplos, não dados de um provedor.

## Testes

```powershell
npm test -- --watch=false
cd academia-pagamento-api
.\mvnw.cmd test
```

## Antes de usar em produção

É necessário escolher um PSP e implementar emissão e consulta de cobranças, webhook HTTPS com autenticação conforme a documentação do provedor, idempotência por identificador efetivo da transação, conciliação, tratamento de eventos fora de ordem e falhas, créditos e estornos vinculados ao pagamento original. Também são necessários autenticação/autorização, proteção CSRF, auditoria, banco apropriado, backups e adequação à LGPD. Os eventos simulados não são um webhook seguro e não devem ser usados para baixas reais.

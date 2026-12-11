# Food Project — Frontend

Interface web do Food Project, construída com Next.js e React. O frontend oferece catálogo público e operações administrativas de catálogo, pedidos e consulta de usuários.

## Estado atual

- Tela de login administrativo em `/admin/login`.
- Catálogo público em `/`, com busca por nome e filtro por categoria.
- Área administrativa protegida por verificação do usuário e do papel `admin`.
- Dashboard em `/admin` com contagens de pedidos e produtos e os cinco pedidos mais recentes.
- Listagem, busca, criação, edição e exclusão de produtos em `/admin/products`.
- Fila administrativa de pedidos em `/admin/orders`, com detalhes e transições de status permitidas pelo backend.
- Consulta administrativa de usuários em `/admin/users`, com busca e detalhes de contato/endereço.
- Listagem, criação, edição e exclusão de categorias em `/admin/categories`.
- A exclusão pede confirmação e explica quando o backend impede remover uma categoria associada a produtos.
- Categorias carregadas do backend para apoiar o cadastro de produtos.
- Route handlers Next.js fazem a comunicação servidor-servidor com a API e guardam os tokens em cookies `HttpOnly`.
- Logout administrativo revoga o refresh token no backend e limpa a sessão local.
- A sessão administrativa é renovada automaticamente quando o token de acesso expira.

O handler de login administrativo usa `data.accessToken` e `data.refreshToken`, conforme a API. O token de acesso expira após 15 minutos; a sessão de refresh tem duração máxima de sete dias no backend. Login/cadastro de cliente, carrinho e checkout ainda não estão disponíveis.

## Tecnologias

- Next.js 16 e React 19.
- TypeScript.
- TanStack Query.
- Tailwind CSS 4.
- ESLint.

## Configuração e execução

Requisitos de desenvolvimento: Node.js `^22.12.0`, `^24.0.0` ou `>=26.0.0` (conforme o Vitest) e npm. Na pasta `food-project-frontend/`, instale as dependências:

```bash
npm install
```

Configure `.env.local` com a URL base do backend:

```env
BACKEND_URL=http://localhost:3001
```

Inicie o backend na porta correspondente (por exemplo, `PORT=3001 npm run dev` na pasta `backend/`) e depois execute o frontend:

```bash
npm run dev
```

Abra `http://localhost:3000`. O valor de `BACKEND_URL` é usado pelos route handlers do servidor Next.js e não deve ser exposto como variável pública do navegador.

## Comandos

```bash
npm run dev
npm run build
npm run start
npm run lint
npm test
```

Os testes Vitest validam os contratos administrativos de autenticação e os proxies de pedidos, produtos, categorias e usuários, sem exigir conexão com o backend.

Para validar o fluxo manualmente, inicie o backend e o frontend e abra `/` sem autenticação; confira a busca e o filtro por categoria. Autentique-se em `/admin/login` com uma conta administrativa. Em `/admin/products`, crie um produto, edite seu nome ou preço e exclua-o; tente também excluir um produto que esteja em um carrinho para verificar a mensagem de conflito do backend. Sem categorias, o formulário orienta cadastrá-las primeiro. Em `/admin/orders`, abra um pedido e atualize o status passo a passo; confira que estados terminais não oferecem novas ações. A partir do detalhe do pedido, consulte o cadastro do cliente em `/admin/users`. Pesquise usuários por nome, email ou telefone e confira o endereço no detalhe. Em `/admin/categories`, crie e edite uma categoria; tente excluir uma associada a produtos para conferir a mensagem de conflito. Confira em `/admin` os totais e pedidos contra a API; em andamento inclui confirmados, em preparo e prontos. Uma conta de cliente deve receber acesso negado; credenciais inválidas devem exibir erro. Aguarde 15 minutos e recarregue o painel em duas abas para testar a renovação. Clique em **Sair** e confirme que o painel exige autenticação.

## Estrutura

```text
app/
├── (auth)/admin/login/
├── admin/               # dashboard, pedidos, produtos, categorias e usuários
├── api/                 # proxy para autenticação, catálogo, pedidos e usuários
└── layout.tsx
components/
├── auth/
├── layout/
└── ui/
features/
├── categories/
├── dashboard/
├── orders/
├── products/
└── users/
lib/
└── dal.ts               # leitura server-side do usuário autenticado
```

As páginas administrativas usam a camada `features/` para componentes, hooks e serviços; os endpoints em `app/api/` encaminham as chamadas ao backend sem expor o token ao código cliente.

## Contratos e limitações identificados

- A renovação usa Web Locks para coordenar login, logout e requisições autenticadas entre abas da mesma origem; requer navegador compatível e contexto seguro (HTTPS ou localhost). Sem Web Locks, o usuário deve encerrar a sessão e entrar novamente. A rotação não estende o prazo de sete dias da sessão no backend.
- Se a revogação falhar, os cookies são mantidos para nova tentativa. Sessões criadas antes da integração do refresh token só podem ser encerradas localmente pelo frontend. O logout revoga o refresh token, mas o JWT de acesso já emitido continua válido no backend até expirar.
- O backend limita todas as rotas de autenticação pelo IP da conexão; quando vários usuários acessam pelo mesmo servidor Next.js, esse limite é compartilhado.
- As listagens `GET /products` e `GET /categories` são públicas no backend; consultas por ID e escritas continuam protegidas. O proxy público não usa credenciais privilegiadas.
- O carrinho e os pedidos já existem no backend. O checkout calcula a taxa de entrega e o total no servidor, mas não há endpoint para consultar a taxa antes de criar o pedido.
- Pedidos incluem `userId`, mas não os dados do cliente; o administrador pode consultá-los pela API de usuários.
- O dashboard consulta as listas completas de pedidos e produtos: a API atual não oferece paginação nem endpoint de indicadores. Os horários são exibidos no fuso de Brasília.
- A consulta de usuários também não é paginada; a API retorna `id`, nome, email, telefone, papel e endereço, sem data de criação.
- A exclusão de categorias é recusada pelo backend com `409` enquanto houver produtos associados; a tela mantém a categoria e apresenta a explicação do conflito.
- O backend também recusa com `409` a exclusão de produtos presentes em carrinhos; nome, preço e categoria seguem os limites de validação da API.

## Próximos passos

- Criar uma prévia de checkout calculada pelo backend antes de implementar o resumo de entrega e total.
- Criar login/cadastro de cliente e os fluxos de carrinho, checkout, pedidos e perfil sobre os contratos do backend.

# Food Project — Frontend

Interface web do Food Project, construída com Next.js e React. O frontend oferece catálogo público e operações administrativas de catálogo, pedidos e consulta de usuários.

## Estado atual

- Tela de login administrativo em `/admin/login`.
- Catálogo público em `/`, com busca por nome e filtro por categoria.
- Cadastro público de clientes em `/register` e login de cliente em `/login`.
- Carrinho do cliente em `/cart`, persistido pelo backend por usuário.
- Checkout em `/checkout`, com retirada ou entrega e prévia de valores calculada pelo backend.
- Área administrativa protegida por verificação do usuário e do papel `admin`.
- As páginas administrativas validam a sessão no servidor antes de renderizar; a navegação instantânea do Next fica desabilitada para esses segmentos protegidos.
- Dashboard em `/admin` com contagens de pedidos e produtos e os cinco pedidos mais recentes.
- Listagem, busca, criação, edição e exclusão de produtos em `/admin/products`.
- Fila administrativa de pedidos em `/admin/orders`, com detalhes e transições de status permitidas pelo backend.
- Consulta administrativa de usuários em `/admin/users`, com busca e detalhes de contato/endereço.
- Listagem, criação, edição e exclusão de categorias em `/admin/categories`.
- Criação de categorias em tela dedicada em `/admin/categories/create-category`, seguindo o fluxo de criação de produtos.
- A exclusão pede confirmação e explica quando o backend impede remover uma categoria associada a produtos.
- Categorias carregadas do backend para apoiar o cadastro de produtos.
- No catálogo, a sessão autenticada substitui os links de login/cadastro por um ícone de usuário; os cards permitem escolher a quantidade a adicionar ao carrinho.
- Route handlers Next.js fazem a comunicação servidor-servidor com a API e guardam os tokens em cookies `HttpOnly`.
- Logout revoga o refresh token no backend e limpa a sessão local.
- A sessão administrativa é renovada automaticamente quando o token de acesso expira.

Os logins administrativo e de cliente usam endpoints distintos e validam explicitamente o papel retornado pelo backend. O cadastro público cria somente usuários `customer`, sem aceitar seleção de papel. Ambos os fluxos armazenam `data.accessToken` e `data.refreshToken` em cookies `HttpOnly`; a recuperação de sessão aceita ambos os papéis, enquanto os layouts continuam protegendo suas áreas separadamente. O token de acesso expira após 15 minutos; a sessão de refresh tem duração máxima de sete dias no backend. O cliente pode gerenciar seu carrinho e finalizar pedidos; histórico e perfil ainda não estão disponíveis.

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

Os testes Vitest validam os contratos de autenticação, os proxies de carrinho e checkout e os recursos administrativos, sem exigir conexão com o backend.

Para validar o fluxo manualmente, inicie o backend e o frontend e abra `/` sem autenticação; confira a busca, o filtro e os links para entrar e criar conta. Em `/register`, cadastre um cliente com endereço, telefone e senha válidos; confirme que email ou telefone duplicado e dados inválidos exibem erro. Entre em `/login` usando email ou telefone e a senha cadastrada. Uma conta de administrador não deve ser aceita nesse formulário. Encerre a sessão anterior antes de trocar entre contas. No catálogo, adicione produtos, abra `/cart`, altere quantidades e remova itens. Em `/checkout`, teste retirada e entrega, confira que a taxa e os totais vêm da prévia do backend e confirme o pedido.

Autentique-se em `/admin/login` com uma conta administrativa. Em `/admin/products`, crie um produto, edite seu nome ou preço e exclua-o; tente também excluir um produto que esteja em um carrinho para verificar a mensagem de conflito do backend. Sem categorias, o formulário orienta cadastrá-las primeiro. Em `/admin/orders`, abra um pedido e atualize o status passo a passo; confira que estados terminais não oferecem novas ações. A partir do detalhe do pedido, consulte o cadastro do cliente em `/admin/users`. Pesquise usuários por nome, email ou telefone e confira o endereço no detalhe. Em `/admin/categories`, use **Nova categoria** para abrir `/admin/categories/create-category`, edite uma categoria e tente excluir uma associada a produtos para conferir a mensagem de conflito. Confira em `/admin` os totais e pedidos contra a API; em andamento inclui confirmados, em preparo e prontos. Uma conta de cliente deve receber acesso negado; credenciais inválidas devem exibir erro. Aguarde 15 minutos e recarregue o painel em duas abas para testar a renovação. Clique em **Sair** e confirme que o painel exige autenticação.

## Estrutura

```text
app/
├── (auth)/              # login de cliente, cadastro e login admin
├── (customer)/          # área protegida do cliente: carrinho e checkout
├── admin/               # dashboard, pedidos, produtos, categorias e usuários
├── api/                 # proxy para autenticação, catálogo, pedidos e usuários
└── layout.tsx
components/
├── auth/
├── layout/
└── ui/
features/
├── auth/
├── cart/
├── categories/
├── dashboard/
├── orders/
├── products/
└── users/
lib/
└── dal.ts               # leitura server-side do usuário autenticado
```

As páginas administrativas usam a camada `features/` para componentes, hooks e serviços; os endpoints em `app/api/` encaminham as chamadas ao backend sem expor o token ao código cliente.

Para novos fluxos administrativos, mantenha a criação em uma tela dedicada, limpe os campos somente após a confirmação da API e apresente feedback de sucesso após criar ou excluir.

## Contratos e limitações identificados

- A renovação usa Web Locks para coordenar refresh, logout e requisições autenticadas entre abas da mesma origem; requer navegador compatível e contexto seguro (HTTPS ou localhost). Sem Web Locks, o usuário deve encerrar a sessão e entrar novamente. A rotação não estende o prazo de sete dias da sessão no backend.
- `POST /users` é público e cria sempre um cliente; o frontend envia apenas nome, email, telefone, senha e endereço. `POST /auth/login` recebe identificador (email ou telefone) e senha; o proxy administrativo aceita somente `admin`, enquanto o proxy de cliente aceita somente `customer`. Sessões de ambos os papéis usam os mesmos cookies e precisam ser encerradas antes de iniciar outra.
- `GET/DELETE /cart`, `POST /cart/items` e `PATCH/DELETE /cart/items/:productId` exigem autenticação no backend; o proxy encaminha o token HttpOnly e os valores retornados pelo backend são a fonte do carrinho. A quantidade por produto é limitada a 99.
- Se a revogação falhar, os cookies são mantidos para nova tentativa. Sessões criadas antes da integração do refresh token só podem ser encerradas localmente pelo frontend. O logout revoga o refresh token, mas o JWT de acesso já emitido continua válido no backend até expirar.
- O backend limita todas as rotas de autenticação pelo IP da conexão; quando vários usuários acessam pelo mesmo servidor Next.js, esse limite é compartilhado.
- As listagens `GET /products` e `GET /categories` são públicas no backend; consultas por ID e escritas continuam protegidas. O proxy público não usa credenciais privilegiadas.
- `POST /orders/preview` calcula itens, subtotal, taxa e total a partir do carrinho autenticado sem alterá-lo; `POST /orders` recebe somente fulfillment, endereço de entrega quando necessário e observações, recalcula os valores e esvazia o carrinho.
- Pedidos incluem `userId`, mas não os dados do cliente; o administrador pode consultá-los pela API de usuários.
- O dashboard consulta as listas completas de pedidos e produtos: a API atual não oferece paginação nem endpoint de indicadores. Os horários são exibidos no fuso de Brasília.
- A consulta de usuários também não é paginada; a API retorna `id`, nome, email, telefone, papel e endereço, sem data de criação.
- A exclusão de categorias é recusada pelo backend com `409` enquanto houver produtos associados; a tela mantém a categoria e apresenta a explicação do conflito.
- O backend também recusa com `409` a exclusão de produtos presentes em carrinhos; nome, preço e categoria seguem os limites de validação da API.

## Próximos passos

- Implementar histórico de pedidos e perfil de cliente sobre os contratos do backend.

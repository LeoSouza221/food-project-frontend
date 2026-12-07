# Food Project — Frontend

Interface web do Food Project, construída com Next.js e React. O frontend atual concentra-se em um painel administrativo inicial para autenticação e gerenciamento do catálogo.

## Estado atual

- Tela de login administrativo em `/admin/login`.
- Área administrativa protegida por verificação do usuário e do papel `admin`.
- Listagem e criação de produtos em `/admin/products`.
- Categorias carregadas do backend para apoiar o cadastro de produtos.
- Route handlers Next.js fazem a comunicação servidor-servidor com a API e guardam os tokens em cookies `HttpOnly`.
- Logout administrativo revoga o refresh token no backend e limpa a sessão local.

O handler de login administrativo usa `data.accessToken` e `data.refreshToken`, conforme a API. A renovação automática ainda não está integrada; o acesso expira após 15 minutos. Ainda não há interface de cliente, carrinho ou checkout.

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

Os testes Vitest incluem a validação dos contratos de login e logout administrativos, sem exigir conexão com o backend.

Para validar o fluxo manualmente, inicie o backend e o frontend, acesse `/admin/login` e autentique-se com uma conta administrativa existente. Uma conta de cliente deve receber acesso negado; credenciais inválidas devem exibir erro. No painel, clique em **Sair** e confirme que o acesso ao painel exige novo login. Se o acesso expirar antes do logout, a página de login permite encerrar a sessão anterior antes de entrar novamente.

## Estrutura

```text
app/
├── (auth)/admin/login/
├── admin/
├── api/                 # proxy para autenticação, produtos e categorias
└── layout.tsx
components/
├── auth/
├── layout/
└── ui/
features/
├── categories/
└── products/
lib/
└── dal.ts               # leitura server-side do usuário autenticado
```

As páginas administrativas usam a camada `features/` para componentes, hooks e serviços; os endpoints em `app/api/` encaminham as chamadas ao backend sem expor o token ao código cliente.

## Contratos e limitações identificados

- Os cookies de acesso e refresh têm validade máxima de 15 minutos e sete dias, respectivamente. Sem renovação automática, o usuário precisa encerrar a sessão anterior antes de autenticar-se novamente. Se a revogação falhar, os cookies são mantidos para nova tentativa. Sessões criadas antes da integração do refresh token só podem ser encerradas localmente pelo frontend.
- O logout revoga o refresh token, mas o JWT de acesso já emitido continua válido no backend até expirar. O backend limita as rotas de autenticação pelo IP da conexão e rotaciona os refresh tokens; isso deve ser considerado em chamadas concorrentes e no proxy.
- A leitura de produtos e categorias exige autenticação no backend. Um catálogo público depende de suporte explícito na API; não deve ser exposto usando credenciais privilegiadas no proxy.
- O carrinho e os pedidos já existem no backend. O checkout calcula a taxa de entrega e o total no servidor, mas não há endpoint para consultar a taxa antes de criar o pedido.
- Pedidos incluem `userId`, mas não os dados do cliente; o administrador pode consultá-los pela API de usuários.

## Próximos passos

- Integrar renovação automática de sessão com segurança, incluindo concorrência.
- Finalizar dashboard, catálogo administrativo, categorias, pedidos e consulta de usuários.
- Criar uma leitura pública de catálogo no backend e integrá-la ao frontend, preservando as autorizações de escrita.
- Criar uma prévia de checkout calculada pelo backend antes de implementar o resumo de entrega e total.
- Criar as interfaces de cliente, carrinho, checkout, pedidos e perfil sobre os contratos do backend.

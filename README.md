# Food Project — Frontend

Interface web do Food Project, construída com Next.js e React. O frontend atual concentra-se em um painel administrativo inicial para autenticação e gerenciamento do catálogo.

## Estado atual

- Tela de login administrativo em `/admin/login`.
- Área administrativa protegida por verificação do usuário e do papel `admin`.
- Listagem e criação de produtos em `/admin/products`.
- Categorias carregadas do backend para apoiar o cadastro de produtos.
- Route handlers Next.js fazem a comunicação servidor-servidor com a API e guardam o token de acesso em cookie `HttpOnly`.

O fluxo de login e a integração com a API ainda precisam de alinhamento: o frontend valida uma propriedade `data.token`, enquanto a API atual retorna `data.accessToken`. Até corrigir esse contrato, não se deve considerar o login de ponta a ponta concluído. Ainda não há interface de cliente, carrinho ou checkout.

## Tecnologias

- Next.js 16 e React 19.
- TypeScript.
- TanStack Query.
- Tailwind CSS 4.
- ESLint.

## Configuração e execução

Requisitos: Node.js e npm. Na pasta `food-project-frontend/`, instale as dependências:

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
```

O projeto ainda não define um script de testes automatizados no `package.json`.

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

- O backend retorna `data.accessToken` e `data.refreshToken` no login. O frontend atual ainda não integra renovação ou revogação da sessão.
- A leitura de produtos e categorias exige autenticação no backend. Um catálogo público depende de suporte explícito na API; não deve ser exposto usando credenciais privilegiadas no proxy.
- O carrinho e os pedidos já existem no backend. O checkout calcula a taxa de entrega e o total no servidor, mas não há endpoint para consultar a taxa antes de criar o pedido.
- Pedidos incluem `userId`, mas não os dados do cliente; o administrador pode consultá-los pela API de usuários.

## Próximos passos

- Corrigir o contrato de login e integrar sessão, renovação e logout com segurança.
- Finalizar dashboard, catálogo administrativo, categorias, pedidos e consulta de usuários.
- Criar uma leitura pública de catálogo no backend e integrá-la ao frontend, preservando as autorizações de escrita.
- Criar uma prévia de checkout calculada pelo backend antes de implementar o resumo de entrega e total.
- Criar as interfaces de cliente, carrinho, checkout, pedidos e perfil sobre os contratos do backend.

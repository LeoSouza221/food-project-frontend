# Evolução do Food Project Frontend — Área Administrativa e Área do Cliente

Você está trabalhando no frontend de um projeto chamado **Food Project**, uma aplicação de pedidos de restaurante. O objetivo é evoluir a aplicação existente, finalizando a área administrativa e criando a experiência completa para clientes.

**IMPORTANTE: não crie um projeto novo e não substitua a arquitetura atual sem uma justificativa técnica concreta.** Primeiro analise os arquivos existentes e continue a implementação a partir deles.

## 1. Contexto técnico

O frontend utiliza:

- Next.js 16 com App Router.
- React 19.
- TypeScript.
- Tailwind CSS 4.
- Componentes baseados em shadcn/ui e Base UI.
- Lucide React para ícones.
- TanStack Query 5 para gerenciamento de dados e cache.
- Sonner para notificações.
- Next.js Route Handlers como camada intermediária entre navegador e backend.
- Cookie `HttpOnly` para armazenar o token de autenticação.
- Server-side authentication e DAL para verificar o usuário autenticado.

A estrutura atual utiliza:

- `app/`: páginas, layouts e Route Handlers.
- `components/`: componentes compartilhados e componentes de layout.
- `features/`: funcionalidades organizadas por domínio, com componentes, hooks, services e types.
- `lib/`: utilitários e acesso a dados no servidor.
- `providers/`: providers globais.

Mantenha esse padrão.

Antes de escrever código, consulte as instruções do projeto em `AGENTS.md` e a documentação correspondente à versão instalada do Next.js 16, especialmente quando houver dúvidas sobre APIs ou convenções atuais.

## 2. Estado atual da aplicação

Já existe uma primeira versão da área administrativa:

- Login administrativo em `/admin/login`.
- Layout administrativo com header e sidebar.
- Proteção da área administrativa por verificação de usuário e role `admin`.
- Listagem de produtos em `/admin/products`.
- Busca de produtos.
- Cadastro de produtos em `/admin/products/create-product`.
- Carregamento de categorias para o cadastro de produtos.
- Hooks e services de produtos e categorias.
- TanStack Query configurado globalmente.
- Route Handlers para login, produtos e categorias.
- DAL para obter o usuário autenticado.

A implementação atual ainda é inicial. Não considere que as funcionalidades estão completas apenas porque existem páginas ou componentes.

## 3. Backend e regras de negócio

O backend é um projeto separado, desenvolvido em Node.js nativo (`node:http`), TypeScript e PostgreSQL, sem Express.

Ele já possui funcionalidades de:

- Autenticação e autorização por roles `admin` e `customer`.
- Cadastro e gerenciamento de usuários.
- Categorias e produtos.
- Sessões e refresh tokens.
- Carrinho de compras.
- Pedidos.
- Checkout com entrega ou retirada.
- Histórico de pedidos.
- Atualização do status dos pedidos pelo administrador.

**Não invente endpoints, propriedades, formatos de resposta ou regras de negócio.**

Antes de implementar cada funcionalidade:

1. Analise o backend disponível no repositório ou nos arquivos fornecidos.
2. Consulte as rotas, controllers, services, types e repositories relevantes.
3. Identifique os métodos HTTP, caminhos, parâmetros e formatos reais das requisições e respostas.
4. Confira quais operações exigem autenticação e quais roles são permitidas.
5. Só então implemente a integração no frontend.

Se não tiver acesso ao backend, informe exatamente quais contratos ou arquivos são necessários. Não invente um contrato para continuar.

## 4. Objetivo A — Finalizar a área administrativa

A área administrativa deve permitir gerenciar a operação do restaurante.

### Dashboard administrativo

Criar uma página inicial em `/admin` com informações úteis para a operação.

Considerar:

- Quantidade de pedidos.
- Pedidos aguardando confirmação.
- Pedidos em andamento.
- Quantidade de produtos cadastrados.
- Resumo dos pedidos recentes.

Não inventar indicadores que não possam ser obtidos pelas APIs existentes. Se necessário, apresentar apenas dados disponíveis.

### Produtos

Finalizar o gerenciamento de produtos:

- Listagem.
- Busca.
- Cadastro.
- Edição.
- Exclusão.
- Associação com categorias.
- Exibição de preços formatados em BRL.
- Estados de carregamento, erro e lista vazia.
- Confirmação antes de ações destrutivas.

### Categorias

Criar gerenciamento de categorias:

- Listagem.
- Cadastro.
- Edição.
- Exclusão.
- Validação de formulários.
- Tratamento de erros do backend, inclusive quando uma categoria não puder ser excluída porque possui produtos associados.

### Pedidos

Criar a área administrativa de pedidos:

- Listar todos os pedidos.
- Consultar detalhes de um pedido.
- Visualizar cliente, itens, quantidades e valores.
- Identificar se é entrega ou retirada.
- Exibir endereço quando aplicável.
- Exibir observações.
- Exibir data e status.
- Atualizar status respeitando as transições permitidas pelo backend.

Os status possíveis são:

- `pending`
- `confirmed`
- `preparing`
- `ready`
- `completed`
- `cancelled`

Criar uma apresentação amigável em português para esses status.

Não permitir transições inválidas na interface, mas manter o backend como autoridade final da regra.

### Usuários

Criar uma área administrativa para consultar usuários, respeitando os campos efetivamente disponibilizados pela API.

Não criar operações administrativas que não existam no backend.

### Layout administrativo

Melhorar o layout existente:

- Sidebar com navegação funcional.
- Item ativo de acordo com a rota.
- Header consistente.
- Responsividade.
- Navegação mobile.
- Acesso ao perfil e logout.
- Estados visuais coerentes.

## 5. Objetivo B — Criar a área do cliente

A área do cliente deve funcionar como uma loja virtual de restaurante.

Ela deve ter identidade visual própria, mas compartilhar componentes e padrões visuais com o restante da aplicação quando fizer sentido.

### Página inicial e catálogo

Criar a página pública de produtos:

- Exibir produtos disponíveis.
- Exibir categorias.
- Permitir filtrar por categoria.
- Permitir buscar produtos.
- Exibir nome, preço e categoria.
- Exibir botão para adicionar ao carrinho.
- Ter layout responsivo.
- Exibir estados de carregamento, erro e catálogo vazio.

Não inventar imagens ou campos que não existam no backend. Se o backend ainda não possuir imagens de produtos, desenvolver a interface sem depender desse recurso.

O catálogo deve poder ser consultado antes do login, se as regras de acesso do backend permitirem. Verifique essa possibilidade e implemente a solução adequada sem comprometer a segurança.

### Cadastro de cliente

Criar página de cadastro em `/register`.

Considerar os campos realmente exigidos pelo backend, incluindo os dados pessoais e de endereço necessários.

- Nome.
- Email.
- Telefone.
- Senha.
- Dados de endereço, conforme contrato real da API.

Implementar validação, feedback de sucesso e erros retornados pelo backend.

O cadastro deve criar usuários com role `customer`, sem permitir que o cliente escolha ou altere sua própria role.

### Login do cliente

Criar página de login em `/login`.

- Permitir autenticação com email ou telefone, conforme contrato do backend.
- Exibir erros de credenciais.
- Redirecionar para a área do cliente após autenticação.
- Preservar a sessão de forma segura.
- Permitir logout.

O login administrativo existente deve continuar funcionando de maneira independente.

**Atenção:** confira o contrato real da resposta de autenticação. O código atual e o README apresentam divergência entre `token` e `accessToken`. Corrija a integração com base no backend, não por suposição.

### Carrinho

Criar página em `/cart`.

Funcionalidades:

- Adicionar produtos.
- Aumentar e diminuir quantidades.
- Remover produtos.
- Exibir subtotal.
- Exibir quantidade total de itens.
- Atualizar os dados após alterações.
- Exibir carrinho vazio.
- Direcionar para o checkout.

O carrinho deve ser persistido pelo backend para o usuário autenticado.

Não utilizar somente localStorage como fonte principal do carrinho.

Não implementar controle de estoque: o projeto não possui gerenciamento de estoque. A quantidade representa a intenção de compra do cliente.

O preço e os totais exibidos devem respeitar os valores retornados ou calculados conforme o contrato do backend. Nunca confiar em valores enviados pelo navegador para fechar um pedido.

### Checkout

Criar página em `/checkout`.

O cliente deve poder escolher:

- Entrega.
- Retirada no estabelecimento.

Para entrega:

- Solicitar endereço.
- Exibir os campos exigidos pelo backend.
- Permitir observações do pedido.

Para retirada:

- Não solicitar endereço de entrega.

Exibir resumo do pedido:

- Produtos.
- Quantidades.
- Subtotal.
- Taxa de entrega, quando aplicável.
- Total.

A taxa de entrega é definida pelo backend. O frontend não deve enviar valores financeiros como fonte de verdade.

Ao confirmar:

- Enviar a requisição de criação do pedido.
- Tratar erros.
- Evitar submissões duplicadas.
- Redirecionar para os detalhes do pedido ou confirmação.

### Meus pedidos

Criar página em `/my-orders`.

- Listar pedidos do cliente autenticado.
- Exibir data, total, tipo de atendimento e status.
- Permitir abrir detalhes.
- Exibir os itens e informações do pedido.
- Apresentar o andamento do pedido de maneira compreensível.

O cliente não deve conseguir consultar pedidos de outros usuários.

### Perfil

Criar página em `/profile`.

- Consultar dados do usuário autenticado.
- Permitir atualizar os dados pessoais e endereço, conforme as operações existentes no backend.
- Exibir informações da conta.
- Permitir logout.

Não criar funcionalidades de alteração de senha se não houver endpoint correspondente.

## 6. Autenticação e segurança

A autenticação deve ser centralizada e consistente.

- Continuar utilizando cookie `HttpOnly`.
- Não expor access token ou refresh token em localStorage, sessionStorage ou código cliente.
- Utilizar Route Handlers do Next.js como intermediários para chamadas autenticadas.
- Implementar proteção das rotas administrativas para `admin`.
- Implementar proteção das rotas privadas do cliente para `customer`, respeitando as regras de acesso.
- Redirecionar usuários não autenticados para login.
- Impedir que clientes acessem páginas administrativas.
- Impedir que administradores sejam tratados como clientes quando isso não fizer sentido para o fluxo.
- Implementar logout com limpeza segura da sessão.
- Verificar como o backend implementa refresh token e rotação de sessão antes de integrar esse fluxo.

Não confundir ocultar um botão com autorização. A autorização deve continuar sendo aplicada pelo backend.

## 7. Arquitetura e padrões de implementação

Preservar a separação por domínio em `features/`.

Exemplo de organização esperada:

```text
features/
├── auth/
├── categories/
├── products/
├── cart/
├── orders/
├── users/
└── dashboard/
```

Cada domínio deve possuir, quando necessário:

- `components/`
- `hooks/`
- `services/`
- `types/`

As páginas do App Router devem ser responsáveis principalmente pela composição das funcionalidades.

Os componentes devem concentrar a interface e as interações.

Os services devem concentrar as chamadas HTTP.

Os hooks devem encapsular o uso do TanStack Query.

Os tipos devem refletir os contratos reais da API.

Os Route Handlers devem centralizar a comunicação segura entre frontend e backend.

Evitar:

- Componentes gigantes.
- Regras de negócio espalhadas pela interface.
- Duplicação de chamadas HTTP.
- Tipos `any`.
- Valores financeiros calculados de maneira inconsistente.
- Lógica de autenticação duplicada.
- Componentes excessivamente genéricos sem necessidade.
- Bibliotecas adicionais sem justificativa.

Utilizar os componentes existentes em `components/ui/` e ampliar essa biblioteca somente quando necessário.

## 8. Experiência visual

A interface deve parecer uma aplicação real de pedidos, não um conjunto de formulários de demonstração.

Diretrizes:

- Visual moderno, limpo e profissional.
- Boa hierarquia visual.
- Espaçamento consistente.
- Responsividade para desktop, tablet e mobile.
- Formulários claros e acessíveis.
- Feedback visual para carregamento, sucesso e erro.
- Skeletons quando apropriado.
- Estados vazios bem apresentados.
- Confirmação para operações destrutivas.
- Valores monetários no padrão brasileiro.
- Textos em português do Brasil.

A área administrativa deve priorizar produtividade e clareza.

A área do cliente deve priorizar descoberta de produtos e facilidade de compra.

Não alterar desnecessariamente a identidade visual já existente.

## 9. Estratégia de implementação

Não implemente todas as funcionalidades de uma só vez.

Trabalhe em etapas pequenas e testáveis:

**Etapa 1 — Auditoria**

- Analisar a estrutura atual.
- Analisar o backend e seus contratos.
- Identificar divergências entre frontend e backend.
- Apresentar o plano de implementação e os arquivos que serão criados ou alterados.

**Etapa 2 — Fundação**

- Corrigir autenticação.
- Organizar os fluxos de sessão.
- Ajustar Route Handlers.
- Criar layouts separados para admin e cliente.
- Criar componentes compartilhados necessários.

**Etapa 3 — Finalização do admin**

- Dashboard.
- Produtos.
- Categorias.
- Pedidos.
- Usuários.
- Layout e navegação.

**Etapa 4 — Área do cliente**

- Catálogo.
- Cadastro.
- Login.
- Carrinho.
- Checkout.
- Meus pedidos.
- Perfil.

**Etapa 5 — Validação**

- Executar lint.
- Executar build.
- Corrigir erros de TypeScript.
- Validar os fluxos principais.
- Conferir autorização e tratamento de erros.
- Verificar responsividade.

Ao terminar cada etapa, apresente:

1. O que foi implementado.
2. Quais arquivos foram criados ou modificados.
3. Quais decisões técnicas foram tomadas e por quê.
4. Quais pontos ainda dependem de alguma informação ou endpoint.
5. Como validar manualmente a funcionalidade.

Não avance silenciosamente para a próxima etapa se houver decisões importantes ou contratos de API ainda não confirmados.

## 10. Forma de trabalho

Quero uma implementação prática, com decisões arquiteturais objetivas e justificadas.

Não apresente longas listas de alternativas quando houver uma solução claramente adequada.

Não reescreva funcionalidades que já estão corretas.

Não utilize dados fictícios para simular uma integração real.

Não deixe botões sem funcionalidade ou telas com dados estáticos apresentados como se viessem do backend.

Quando uma funcionalidade não puder ser implementada por falta de suporte no backend, explique a limitação e não invente uma solução que viole a arquitetura.

**Comece pela Etapa 1: analise o projeto existente, identifique os contratos necessários no backend e apresente um plano concreto para finalizar o admin e construir a área do cliente.**

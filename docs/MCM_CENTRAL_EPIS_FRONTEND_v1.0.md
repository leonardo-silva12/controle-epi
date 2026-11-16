# CENTRAL DE EPIs MCM — ESPECIFICAÇÃO DO FRONTEND E PLANO DE EVOLUÇÃO

> **Código documental:** MCM-FE-001 · **Versão:** 1.0 · **Data:** 12/11/2026  
> **Estado:** EM REVISÃO — blueprint técnico anterior às correções no Lovable e à exportação  
> **Produto:** Central de EPIs MCM · **Origem da aplicação:** Lovable, com backend e dados gerenciados  
> **Responsáveis e aprovadores:** NAO_IDENTIFICADOS  
> **Objetivo:** estabelecer como preservar, melhorar, testar e exportar o frontend existente sem reconstrução inadvertida de autenticação, regras SQL, dados ou integrações.

## Sumário

1. Fontes e restrições de confiabilidade
2. Diagnóstico técnico do frontend atual
3. Princípios e modo de execução
4. Stack real e decisões de compatibilidade
5. Entradas estruturadas
6. Saídas construtivas obrigatórias
7. Frontend Blueprint
8. Fronteira entre frontend, serviços e banco
9. Arquitetura de pastas atual e modularização futura
10. Mapa de módulos e funcionalidades
11. Entidades estruturantes e domínio
12. Layouts e navegação
13. Mapa de rotas e fichas das telas
14. Autenticação, sessão e autorização
15. Regras RBAC/ABAC no cliente
16. Clientes de dados e contratos existentes
17. Serviços de domínio e hooks
18. Mocks, demonstrações e dados estáticos
19. TanStack Query, cache e invalidação
20. Listagens e operações CRUD
21. DataTable e mobile
22. Formulários, validações e máscaras
23. Erros, mensagens e feedback
24. Tipos e contratos
25. Dashboards, custos e documentos
26. PWA, offline e conectividade
27. Configuração de ambiente e segurança de segredos
28. Acessibilidade e responsividade
29. Integrações externas na UI
30. Funcionalidades especializadas, motion e IA
31. Testes frontend e regressões
32. Build, execução e observabilidade
33. Exportação, higienização e repositório
34. Handoff para backend, APIs e banco
35. Rastreabilidade dos 37 requisitos
36. Matriz de implementação de UI no Lovable
37. Prompts operacionais por fase
38. Decisões e riscos
39. Critérios de aceite, maturidade e entrega
40. Próximos passos

## 1. Fontes e restrições de confiabilidade

| ID | Fonte | Uso neste documento |
|---|---|---|
| Q-01 | Questionário do idealizador | Papéis, regras, integrações e fluxos desejados |
| A-01 | Auditoria Lovable de 12/11/2026 | 13 rotas, arquivos, dependências, serviços e lacunas reportadas |
| D-01 | Diagnóstico técnico MCM v1.0 | Classificação técnica, riscos e limitações do inventário |
| C-01 | Contexto, Brief e Discovery v1.0 | Escopo, valor, jornada e prioridades |
| R-01 | Requisitos MCM v1.0 | RF-001 a RF-037 e prioridades declaradas |
| F-01 | Especificação Funcional MCM v1.0 | FUNC-001 a FUNC-037, fluxos e lotes de interface |
| V-01 | Design System MCM v1.0 | Contrato visual, componentes, 13 telas e critérios |

**Confiabilidade:** a base de código não foi inspecionada independentemente nesta conversa. Os caminhos/funções a seguir são `RELATADOS_EM_AUDITORIA`, não garantia de estado atual do Lovable. Quando não há assinatura, nome de função ou comportamento validado, marcar `NAO_IDENTIFICADO`. Uma proposta de estrutura não equivale a arquivo existente.

## 2. Diagnóstico técnico do frontend atual

**A-01 relata:** React 19, TanStack Start/Router/Query, Vite 8, TypeScript, Tailwind CSS v4, componentes shadcn/Radix, Sonner, Recharts, Barlow declarada, aplicação SSR e serviços Supabase/PostgreSQL. Há 13 telas, código conectado a Auth e RPCs, PWA/Service Worker e funções de domínio. **Não** se trata de frontend exclusivamente simulado.

**Débitos reportados:** limite de 500 registros, erros que aparecem como listas vazias ou zeros, detalhes tratados como “não encontrado” após falha, componentes/telas grandes, lógica offline antiga, dependência de serviço biométrico local, ausência de testes automatizados, validação de mobile restrita ao login e divergências de texto/fluxo.

**Mudanças realizadas pelo Lovable durante a auditoria:** correção de nulidade em documento emitido, ajuste de tipo na rota raiz e atualização de pacotes TanStack e dependências. Registrar essas diferenças como parte da linha-base antes de executar novos lotes.

| Área | Estado do relato | Decisão inicial |
|---|---|---|
| Rotas | IMPLEMENTADO, TanStack Router file-based | **Manter**, sem migração automática |
| Framework | IMPLEMENTADO, TanStack Start/SSR | **Manter**, confirmar modo de execução após exportação |
| UI e tokens | IMPLEMENTADO/PARCIAL | Reutilizar componentes, aplicar contrato visual |
| Queries/caches | IMPLEMENTADO TanStack Query | Preservar; revisar erros e invalidação |
| Auth/RLS | IMPLEMENTADO no código/Cloud | Não alterar pela interface sem autorização |
| Dados | SDK/RPC real e persistência | Não trocar por mocks ou REST fictício |
| Biometria | Adapter real/parcial e demo | Separar piloto e produção claramente |
| PWA/Offline | Implementações presentes e caminhos legados | Não permitir conclusão biométrica offline |
| Testes | Não encontrados pela auditoria | Criar plano e testes de regressão na etapa autorizada |
| Repositório corporativo | Exportação ainda não feita | Fazer somente após aceitação visual e inventário de Cloud |

## 3. Princípios e modo de execução

1. **Preservar primeiro:** código e contratos atuais têm prioridade sobre modelos genéricos de aplicativo React.
2. **Frontend não autoriza:** ocultar menu não impede leitura de dados; a política de servidor/RLS/RPC é fonte final.
3. **Separar falhas:** `empty` apenas com consulta válida; `error` após falha; `forbidden` após negação; `not_found` após ausência comprovada.
4. **Sem falsas conclusões:** biometria, retirada, e-mail e documento só podem mostrar sucesso quando o serviço confirmou a respectiva etapa.
5. **Mobile real:** preservar ações operacionais em cards, sheets e formulários adaptativos.
6. **Sem integração inventada:** não criar novos endpoints `/api/v1` por convenção enquanto a stack atual usa SDK/RPC.
7. **Isolamento de mudança:** correções por lotes, evidência de diff e build antes de exportar.
8. **Handoff rastreável:** cada tela aponta para dados, autorização, estados, testes e riscos.

## 4. Stack real e decisões de compatibilidade

| Camada | Estado reportado | Orientação |
|---|---|---|
| UI | React 19 + TypeScript | Manter compatibilidade da versão já instalada |
| Runtime | TanStack Start/SSR | Não converter para SPA estática automaticamente |
| Router | TanStack Router file-based | Manter e registrar a exceção técnica justificada |
| Build | Vite 8 | Rever config real no momento da exportação |
| CSS | Tailwind CSS 4, shadcn/Radix | Reutilizar; não aplicar exemplos Tailwind v3 sem adaptação |
| Data fetching | TanStack Query 5 | Query keys por escopo/obra/filtros; cache seguro |
| Autenticação | SDK/serviços gerenciados | Evitar sessão inventada em localStorage |
| Dados/Rules | PostgreSQL, RPC, RLS e funções | Preservar comportamento e contratos existentes |
| Documentos | QR, impressão e pdf-lib em funções | Inspecionar módulos específicos antes de alterar |
| Package manager atual | Bun, `bun.lock` | Não substituir enquanto estiver trabalhando no Lovable |
| Package manager destino | npm (padrão desejado) | **Proposta pós-exportação**, após prova de compatibilidade SSR/locks |
| Rotas genéricas React Router | Não encontradas | Migração não justificada para esta fase |
| Testes | Sem suíte própria identificada | Planejar Vitest/Testing Library e Playwright para fluxos críticos |

### Decisão recomendada de roteador

O projeto herdado possui TanStack Start e TanStack Router integrados. Adotar React Router somente para uniformização provocaria retrabalho e risco de regressão; **manter TanStack Router** é a recomendação inicial. Registrar em `docs/decisions/decision-log.md` após avaliação do responsável técnico. Nunca substituir `src/router.tsx`, `src/start.ts` ou `src/server.ts` por entrypoints de uma SPA convencional sem prova de equivalência.

## 5. Entradas estruturadas

```yaml
frontend:
  product: "Central de EPIs MCM"
  type: "sistema interno operacional e gerencial"
  source: "Lovable"
  current_maturity: "nivel_3_parcial; nao_homologado"
  target_before_export: "frontend_visualmente_validado_e_com_comportamentos_regressivos_testados"
  design_reference: "MCM-DS-001"
  requirements_reference: "R-01"
  functionality_reference: "F-01"
  runtime: "TanStack Start + TanStack Router"
  package_manager_current: "Bun"
  backend_current: "Supabase/PostgreSQL com Auth, RLS, RPCs, Storage e Edge Functions"
  sdk_imports_reported: "src/integrations/supabase/"
  source_layout: "raiz do projeto no Lovable"
  future_repository_layout: "a definir; /frontend + /backend apenas apos analise do runtime"
  demo_biometrics: "existe; nao ativar na producao"
  actual_page_count_reported: 13
  full_authenticated_testing: false
  theme_load_validation: false
  design_tokens_verified: false
  backend_migration_decided: false
  production_ready: false
```

## 6. Saídas construtivas obrigatórias

Este documento entrega: diagnóstico frontend, blueprint, treze fichas de tela, mapa de rotas/layouts, módulos, componentes, serviços/hooks/schemas candidatos, plano de mocks, controles de autorização, handoff a dados/API/backend, matriz RF-001 a RF-037, 10 lotes Lovable, quatro modelos de prompt, testes e checklist de exportação. **Não inclui implementação de código no Lovable ou migração real.**

## 7. Frontend Blueprint

```yaml
frontend_blueprint:
  app:
    name: "Central de EPIs MCM"
    execution_mode: "aplicacao existente no Lovable com backend gerenciado"
  maturity:
    current: "nivel_3_integrado_parcial; nao_validado_por_testes"
    target_before_export: "interface_homologada_por_perfil_e_viewport"
  routes:
    public: ["/", "/verificar-documento/$protocolo"]
    authenticated:
      - "/dashboard"
      - "/solicitacoes"
      - "/retiradas"
      - "/retiradas/$retiradaId"
      - "/auditoria"
      - "/auditoria/$aceiteId"
      - "/substituicao/$aceiteId"
      - "/documentos"
      - "/documentos/emitidos/$documentoId"
      - "/biometria"
      - "/admin"
    router: "TanStack Router file-based existente"
  layouts: ["Auth", "AppHorizontal", "Dashboard", "Audit", "PrintA4", "PublicVerification"]
  modules:
    - "auth"
    - "solicitacoes"
    - "retiradas"
    - "biometria"
    - "contingencia"
    - "periodicidade"
    - "auditoria"
    - "documentos"
    - "dashboard"
    - "vales"
    - "administracao"
    - "integracoes"
    - "offline"
  identity: "reutilizar marca e tokens atuais MCM; verificar valores"
  remote_state: "TanStack Query com controle de escopo e erro"
  data: "SDK Supabase, RPCs e Edge Functions atuais; assinaturas a inventariar"
  permissions: "TST, ALMOXARIFE, SMS, GESTOR; escopo por obra no servidor"
  mocks: "apenas biometria demo identificada, nunca transacoes reais"
  integrations: ["Apdata parcial", "SIGOB parcial", "biometria parcial", "e-mail parcial"]
  export_guard: "nao sobrescrever backend SQL/RLS/Storage ou segredos na reorganizacao"
```

## 8. Fronteira entre frontend, serviços e banco

```mermaid
flowchart LR
  U[Usuário por perfil] --> R[Rotas TanStack]
  R --> C[Componentes e hooks de domínio]
  C --> Q[TanStack Query / estado local]
  Q --> S[SDK e adapters existentes]
  S --> A[Auth / RPC / Storage]
  A --> DB[(PostgreSQL e RLS)]
  S --> F[Funções externas]
  F --> EXT[Biometria e provedor de e-mail]
```

**Princípio:** a UI apresenta estado, aplica validação de experiência e aciona adapters; regras de estoque, confirmação, biometria, valor, alcance por obra, história e Vale permanecem no servidor. O futuro serviço corporativo **ainda não tem contrato ou arquitetura decididos**; não forçar clientes REST de exemplo.

## 9. Arquitetura de pastas atual e modularização futura

### Estrutura real relatada

```text
/
├── package.json, bun.lock, bunfig.toml, deno.lock
├── vite.config.ts, tsconfig.json
├── src/
│   ├── router.tsx, start.ts, server.ts, styles.css
│   ├── routes/
│   │   ├── __root.tsx, index.tsx, verificar-documento.$protocolo.tsx
│   │   └── _authenticated/
│   ├── components/
│   │   ├── app-layout.tsx, marca-mcm.tsx
│   │   ├── biometria-piloto.tsx, offline-status.tsx, qr-code.tsx
│   │   └── ui/  # 46 arquivos reportados
│   ├── hooks/
│   ├── lib/
│   └── integrations/supabase/
├── public/
│   ├── favicon.png, manifest.webmanifest, robots.txt, sw.js
└── supabase/
    ├── config.toml, migrations/
    └── functions/biometria-real/, functions/enviar-vale-desconto/
```

### Estrutura modular **proposta para análise após exportação**

```text
frontend/src/
├── routes/                  # preservar file-based TanStack Router
├── components/
│   ├── ui/                 # Radix/shadcn e tokens
│   ├── shared/             # PageHeader, EmptyState, ErrorState, MobileCardList
│   ├── forms/              # campos e mensagens
│   └── layout/             # AppLayout horizontal, PrintA4Layout
├── modules/
│   ├── solicitacoes/{components,hooks,services,schemas,types}/
│   ├── retiradas/{components,hooks,services,schemas,types}/
│   ├── biometria/{components,hooks,services,types}/
│   ├── dashboard/{components,hooks,services,types}/
│   ├── documentos/{components,hooks,services,types}/
│   ├── auditoria/{components,hooks,services,types}/
│   ├── administracao/{components,hooks,services,schemas,types}/
│   └── vales/{components,hooks,services,types}/
├── integrations/supabase/  # clientes reais, preservar contratos e geração de tipos
├── hooks/                  # hooks transversais
├── lib/                    # parsers, offline controlado, adapters
└── styles.css              # tokens de marca e impressão, sem reescrita arbitrária
```

A raiz da versão exportada e a pasta de SQL/migrations/funções **devem ser posicionadas após a decisão sobre runtime e backend**, não simplesmente movidas para `frontend` como conteúdo descartável. Se houver runtime SSR e Edge Functions, considerar artefatos e build distintos em decisão de arquitetura.

## 10. Mapa de módulos e funcionalidades

| Domínio | Telas envolvidas | Serviços/contratos identificados | Estado/próximo passo |
|---|---|---|---|
| Auth/perfis | `/`, layout autenticado | Auth, profiles, `use-sessao.ts` | Testar ausência de perfil e bootstrap |
| Solicitações/estoque | `/solicitacoes` | `criar_solicitacao_epi`, `atualizar_solicitacao_epi` e RPCs de fluxo | Estados e exceções, sem alterar transações |
| Retirada/aceite | `/retiradas`, detalhe | `registrar_recebimento_epi_biometrico` | Biometria homologada + caminho legado pendente |
| Contingência/offline | Fluxos de retirada | `registrar_contingencia_epi`, IndexedDB, Storage | Separar físico/pendente/digital |
| Biometria | `/biometria`, detalhe | `biometria-real`; serviço HTTP local | Não tratar demo como produtiva |
| Auditoria | `/auditoria`, detalhe, substituição | RPCs e eventos, Storage privado | Paginação e integridade |
| Documentos | `/documentos`, emitido, verificação pública | RPC/Storage, QR, impressão | Segurança pública e A4 |
| Dashboard | `/dashboard` | RPCs financeiras, filtros por obra | Custo e erro claramente separados |
| Vales | Dashboard/fluxo de retirada | RPCs, função `enviar-vale-desconto` | Mensagens vs realidade do envio |
| Administração | `/admin` | Colaboradores, obras, perfis, importação | Sucesso parcial, dados por obra |
| Integrações | Administração/domínios | Apdata/SIGOB e funções | Conectores corporativos não homologados |

## 11. Entidades estruturantes e domínio

### Entidades reportadas na aplicação

`profiles`, `usuarios_obras`, `obras`, `colaboradores`, `solicitacoes_epi`, itens de solicitação, retiradas, aceites, eventos, documentos, biometria, Vales Desconto, catálogo de EPIs e custos. **Nomes exatos de todas as 32 tabelas, constraints e triggers requerem consulta do catálogo Cloud.**

### Entidades que não devemos inventar por padrão

Não existe requisito declarado de `tenant`, `subscription`, `billing`, CRM, landing de aquisição, plano ou pagamento. Obras são contexto de autorização e dados, **não** tenants comerciais. Não criar telas fictícias de registro/convites/conta para recebedores de EPI.

## 12. Layouts e navegação

- `AuthLayout`: acesso e recuperação conforme capacidades reais.
- `AppLayout`: header horizontal existente (`app-layout.tsx`), menu por papel, sessão e obras.
- `DashboardLayout`: cards e filtros de custos apenas para SMS/Gestor autorizado.
- `AuditLayout`: evidências, protocolo, histórico e eventos para SMS.
- `PrintA4Layout`: documento sem navegação na impressão.
- `PublicVerificationLayout`: verificação técnica mínima para protocolo.
- `ErrorFallbackLayout`: mensagens de 401/403/404/500/offline sobre estrutura existente.

**Não criar automaticamente** sidebar, rotas de registro adicionais, dashboard operacional para TST ou redirecionamentos não validados. A-01 relata que as páginas de Lotes/Meus Lotes/Simulação SIGOB não existem; não recriá-las por analogia.

## 13. Mapa de rotas e fichas das telas

Os perfis abaixo são provenientes de Q-01 e A-01, mas a autorização efetiva por rota/obra exige teste negativo de backend. As estruturas de UI são **componentes candidatos**, a validar antes de criar novos arquivos. A matriz contém **13 rotas reportadas**, sem contar shells/rotas-pai.

| Rota | Tela | Layout | Acesso relatado | Requisitos principais |
|---|---|---|---|---|
| `/` | Acesso | AuthLayout | Público | RF-001, RF-002 |
| `/dashboard` | Dashboard | DashboardLayout | SMS; Gestor autorizado por obra | RF-002, RF-024, RF-025, RF-026, RF-027, RF-035 |
| `/solicitacoes` | Solicitações | AppLayout | TST; SMS; Almoxarife com ações restritas | RF-003...RF-011, RF-034, RF-035 |
| `/retiradas` | Histórico de retiradas | AppLayout | Almoxarife; SMS; histórico TST conforme regra e contrato real | RF-017, RF-018, RF-034 |
| `/retiradas/$retiradaId` | Retirada e aceite | OperationalFlowLayout | Almoxarife conclui; demais visualizações conforme autorização | RF-012...RF-016, RF-018 |
| `/auditoria` | Auditoria de aceites | AuditLayout | SMS | RF-030, RF-034, RF-037 |
| `/auditoria/$aceiteId` | Dossiê do aceite | AuditLayout | SMS | RF-018, RF-030, RF-037 |
| `/substituicao/$aceiteId` | Substituição de retirada | AuditLayout | SMS | RF-018, RF-030, RF-037 |
| `/documentos` | Documentos e fichas | AuditLayout | SMS | RF-029, RF-030, RF-034 |
| `/documentos/emitidos/$documentoId` | Documento emitido | PrintA4Layout | SMS | RF-029, RF-031 |
| `/biometria` | Biometria | AppLayout | SMS | RF-012, RF-013, RF-015 |
| `/admin` | Administração | SettingsLayout | SMS | RF-011, RF-019, RF-020, RF-021, RF-032 |
| `/verificar-documento/$protocolo` | Verificação pública | PublicVerificationLayout | Público, com resposta técnica restrita | RF-031 |

### Fichas operacionais por tela

#### TELA-01 — Acesso · `/`

- **Layout e acesso:** AuthLayout; Público. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** login, criação de acesso conforme política.
- **Dados/contratos associados:** Auth gerenciado; profiles. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** MarcaMCM; LoginForm; ErrorAlert. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, invalid, unauthorized, success; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Form em uma coluna, botões acessíveis.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** sessão, perfil não carregado, autenticação falha.
- **Rastreabilidade:** RF-001, RF-002.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-02 — Dashboard · `/dashboard`

- **Layout e acesso:** DashboardLayout; SMS; Gestor autorizado por obra. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** filtrar período/obra, consultar custos e Vales conforme acesso.
- **Dados/contratos associados:** RPCs financeiras; retiradas, obras, Vales. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** MetricCard; ChartCard; FilterBar. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, erro RPC, sem dados, forbidden, parcial; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Cards empilhados; filtros em Sheet.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** segregação custos; zero real ≠ erro; escopo por obra.
- **Rastreabilidade:** RF-002, RF-024, RF-025, RF-026, RF-027, RF-035.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-03 — Solicitações · `/solicitacoes`

- **Layout e acesso:** AppLayout; TST; SMS; Almoxarife com ações restritas. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** criar, corrigir, acompanhar, devolver, marcar falta, atender conforme permissão.
- **Dados/contratos associados:** solicitacoes_epi, itens; RPCs criar/atualizar e relacionadas. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** DataTable; MobileCardList; RequestForm; StatusBadge; Dialog. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, empty, error, forbidden, validation, conflict; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Cards, busca e filtros Sheet; form multi-itens.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** pedido com vários EPIs; mesma numeração após devolução; falta estoque ≠ cancelamento.
- **Rastreabilidade:** RF-003...RF-011, RF-034, RF-035.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-04 — Histórico de retiradas · `/retiradas`

- **Layout e acesso:** AppLayout; Almoxarife; SMS; histórico TST conforme regra e contrato real. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** buscar e consultar retiradas e seus status.
- **Dados/contratos associados:** retiradas e itens; SDK/RPC. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** DataTable; MobileCardList; StatusBadge. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, empty, error, forbidden; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Lista em cartões com detalhes e ações possíveis.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** resultados completos; consulta sem custo para perfil operacional.
- **Rastreabilidade:** RF-017, RF-018, RF-034.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-05 — Retirada e aceite · `/retiradas/$retiradaId`

- **Layout e acesso:** OperationalFlowLayout; Almoxarife conclui; demais visualizações conforme autorização. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** conferir itens, validar rosto, confirmar retirada digital única.
- **Dados/contratos associados:** retirada, itens, biometria, RPC registrar_recebimento_epi_biometrico. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** ItemsSummary; CameraStatus; ValidationBanner; ConfirmAction. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** ready, camera_denied, verifying, rejected, offline, submitting, success, error; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Etapas verticalizadas, câmera e botões dimensionados.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** biometria vinculada; não reutilizável; offline bloqueado; duplo clique.
- **Rastreabilidade:** RF-012...RF-016, RF-018.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-06 — Auditoria de aceites · `/auditoria`

- **Layout e acesso:** AuditLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** filtrar eventos, consultar aceites e auditoria.
- **Dados/contratos associados:** eventos/selos/retiradas; RPC/SDK. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** AuditTable; FilterBar; IntegrityBadge. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, empty, error, forbidden; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Cards de eventos e filtros em Sheet.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** limite de 500; autorização; detalhe íntegro.
- **Rastreabilidade:** RF-030, RF-034, RF-037.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-07 — Dossiê do aceite · `/auditoria/$aceiteId`

- **Layout e acesso:** AuditLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** consultar evidências, integridade, invalidar/substituir se permitido.
- **Dados/contratos associados:** aceites, evidências, eventos; RPCs. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** EvidenceTimeline; DocumentViewer; ConfirmDialog. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, invalid, forbidden, integrity_error, success; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Histórico vertical com documentos em painel.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** auditoria não reescrita; documento e permissões.
- **Rastreabilidade:** RF-018, RF-030, RF-037.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-08 — Substituição de retirada · `/substituicao/$aceiteId`

- **Layout e acesso:** AuditLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** solicitar substituição com justificativa conforme RPC real.
- **Dados/contratos associados:** aceites/retiradas/eventos; RPC de substituição. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** ReasonForm; EvidenceSummary; ConfirmDialog. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, validation_error, conflict, forbidden, success; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Form de uma coluna, confirmação explícita.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** regra de substituição, histórico, permissão.
- **Rastreabilidade:** RF-018, RF-030, RF-037.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-09 — Documentos e fichas · `/documentos`

- **Layout e acesso:** AuditLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** buscar, selecionar e emitir ficha consolidada.
- **Dados/contratos associados:** documentos, aceites, retiradas; RPCs. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** DocumentFilters; DataTable/CardList; DocumentCard. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, empty, error, forbidden, success; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Documentos em cards, busca e ações claras.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** integridade da ficha; acesso; dados não truncados.
- **Rastreabilidade:** RF-029, RF-030, RF-034.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-10 — Documento emitido · `/documentos/emitidos/$documentoId`

- **Layout e acesso:** PrintA4Layout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** visualizar QR/protocolo, imprimir e voltar.
- **Dados/contratos associados:** documentos e evidências; storage; hash/protocolo. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** PrintToolbar; DocumentPreview; QRCode. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, not_found, error, print_ready; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Prévia adaptativa com impressão separada.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** A4 multipágina; QR, sem alteração de hash.
- **Rastreabilidade:** RF-029, RF-031.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-11 — Biometria · `/biometria`

- **Layout e acesso:** AppLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** consultar/configurar parâmetros e participantes conforme permissão.
- **Dados/contratos associados:** biometria_config e adapter local/Edge Function. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** BiometryStatus; ConnectionBanner; ConfigPanels. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** connecting, ready, pilot, error, unavailable; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Painéis em uma coluna e status persistente.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** demo não produtiva; câmera/estação; sem dados expostos.
- **Rastreabilidade:** RF-012, RF-013, RF-015.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-12 — Administração · `/admin`

- **Layout e acesso:** SettingsLayout; SMS. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** administrar obras, usuários/vínculos, periodicidade, importar colaboradores.
- **Dados/contratos associados:** obras, colaboradores, profiles, usuarios_obras; RPC/SDK. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** Tabs; AdminForm; ImportResults; DataTable. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** loading, empty, forbidden, validation_error, partial_import, error; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Seções, filtros e formulários adaptados.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** permissões por obra; importação parcial; efeito histórico.
- **Rastreabilidade:** RF-011, RF-019, RF-020, RF-021, RF-032.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

#### TELA-13 — Verificação pública · `/verificar-documento/$protocolo`

- **Layout e acesso:** PublicVerificationLayout; Público, com resposta técnica restrita. A checagem efetiva por rota exige validação de Auth/RLS/RPC.
- **Objetivo/ações:** verificar protocolo sem consultar dados pessoais além do necessário.
- **Dados/contratos associados:** consulta técnica pública de documentos. Assinatura final não presumida; usar o adapter real existente.
- **Componentes candidatos:** ProtocolStatus; ErrorState; EvidenceNotice. Reusar `components/ui/` antes de criar variantes.
- **Estados obrigatórios:** checking, valid, invalid, not_found, error; diferenciar erro real de ausência de dados e falta de permissão.
- **Comportamento mobile:** Informação em uma coluna, legibilidade máxima.
- **Acessibilidade:** título identificável, foco visível, navegação por teclado, textos e botões com nome acessível; diálogos com gerenciamento de foco.
- **Roteiro de teste:** enumeração, exposição de PII, rate-limit e segurança.
- **Rastreabilidade:** RF-031.
- **Status atual:** `RELATADO_EM_AUDITORIA`; comportamento completo ainda não validado por execução autenticada independente.

## 14. Autenticação, sessão e autorização

- `src/hooks/use-sessao.ts` e `_authenticated/route.tsx` são contratos relatados da autenticação/guarda atuais; preservá-los inicialmente.
- Bootstrap do perfil não pode presumir `ALMOXARIFE` ativo quando perfil não foi carregado ou está ausente. A interface deve exibir um estado de carregamento, indisponibilidade ou acesso restrito até verificar o perfil real. **A alteração de regra de autorização depende de engenharia.**
- Sessão expirada: limpar dados de UI sensíveis e orientar reautenticação; cache compartilhado deve ser invalidado conforme implementação real.
- Logout: testar saída da área autenticada, limpeza de contexto/obra, cache e filas locais, considerando limitações offline.
- Histórico de navegação: não retornar a rotas não autorizadas após logout.
- Rotas diretas: testar por URL e refresh, não só pelo menu.
- Não definir cookie HttpOnly, JWT ou refresh novos sem avaliar Auth atual e SSR; estratégia final pertence à arquitetura.

## 15. Regras RBAC/ABAC no cliente

| Área/ação | TST | Almoxarife | SMS | Gestor de Obra |
|---|---|---|---|---|
| Criar/corrigir solicitação | Permitido por obra | Negado | Permitido | Negado |
| Atender/concluir retirada | Negado | Permitido por obra | Negado | Negado |
| Histórico operacional | Permitido sob escopo | Permitido sob escopo | Permitido | Negado conforme declaração |
| Custos e gráficos | **Negado integralmente** | **Negado integralmente** | Permitido | Somente obras autorizadas |
| Gerenciar acesso, auditoria e documentos | Negado | Negado | Permitido | Negado |
| Decidir Vale | Negado | Negado | Consulta/gestão | Permitido sob obra |

As permissões são **regras declaradas**, e devem ser confirmadas pelas políticas do banco. O menu deve apenas orientar; as chamadas de dados não podem obter informações para depois ocultá-las por CSS. Obra selecionada, transferências e concessões manuais são atributos de autorização, não preferências locais.

### Cenários negativos obrigatórios

1. TST solicita gráfico de custo por URL/API; nada financeiro deve ser retornado.
2. Almoxarife tenta exibir custos em tooltip ou exportação; nenhum valor deve vir ao cliente.
3. Gestor acessa obra não atribuída; servidor nega conteúdo.
4. Gestor navega diretamente a `/solicitacoes`; rota e serviços respeitam política aprovada.
5. TST tenta conclusão de retirada; backend nega.
6. Usuário sem perfil tenta sessão e área privada; não é tratado como almoxarife.
7. Mudança de obra/perfil invalida cache pertinente.

## 16. Clientes de dados e contratos existentes

A base possui SDK (`src/integrations/supabase/`), chamadas RPC e Edge Functions. Não há catálogo OpenAPI confirmado. **Não** substituir o mecanismo por `fetch('/api/v1/...')` com endpoints fictícios.

| Operação funcional | Contrato relatado | Estado/gargalo |
|---|---|---|
| Login e perfil | Auth SDK, `profiles`, `usuarios_obras` | Bootstrap e guard a confirmar |
| Criar solicitação | RPC `criar_solicitacao_epi` | Testar transação e permissão |
| Corrigir solicitação | RPC `atualizar_solicitacao_epi` | Histórico e mesma numeração |
| Aceite biométrico | RPC `registrar_recebimento_epi_biometrico` | Validação única por retirada; legado crítico |
| Contingência | RPC `registrar_contingencia_epi` e Storage | Evidência assinada em anexo |
| Biometria | Edge Function `biometria-real`; serviço `:8765` | Produção não homologada |
| Vale/e-mail | Edge Function `enviar-vale-desconto` | Resultado do provedor ≠ entrega de e-mail |
| Documento público | RPC técnica pública | Privacidade a validar |
| Dashboard | RPCs financeiras | Fallback como zeros inadequado |
| Apdata | RPC receptora | Coletor externo incompleto |
| SIGOB | Espelhos catálogo/custo | Ingestão e conciliação incompletas |

**Proposta de camada de serviço:** adaptar consumo por domínio, com métodos tipados, `Result`/erros normalizados e cancelamento/retry quando apropriado. Essa camada pode encapsular SDK/RPC atual, em vez de exigir uma API REST nova.

## 17. Serviços de domínio e hooks

Nomes abaixo são **propostos** e não devem ser citados como arquivos já existentes:

```text
modules/solicitacoes/services/solicitacoes.service.ts
modules/solicitacoes/hooks/useSolicitacoes.ts
modules/solicitacoes/hooks/useCriarSolicitacao.ts
modules/retiradas/services/retiradas.service.ts
modules/retiradas/hooks/useRetirada.ts
modules/retiradas/hooks/useConfirmarRecebimento.ts
modules/dashboard/services/dashboard.service.ts
modules/dashboard/hooks/useIndicadoresPorObra.ts
modules/documentos/services/documentos.service.ts
modules/biometria/services/biometria.service.ts
modules/administracao/services/administracao.service.ts
```

A migração para esses arquivos **não será realizada automaticamente no Lovable**. Priorizar extração incremental após testes; não mover o corpo de uma RPC ou o enforcement de um limite de acesso para um hook de interface.

### Assinaturas e tipos de resultado

- Service recebe filtros e contexto **autorizado pelo servidor**.
- Query tem `{data, error, loading}` ou `Result` equivalente consistente com stack atual.
- Erro 401/403/409/422/500/503 deve ser distinguível sem expor stack trace.
- Tipos e chaves devem derivar de contratos reais, não de `any`/payload inventado.
- Idempotência no cliente (botão desabilitado) não dispensa idempotência de domínio no servidor.

## 18. Mocks, demonstrações e dados estáticos

**Mock confirmado por relato:** adaptador de biometria demo (`biometria-provider.ts`). A-01 não reporta uso generalizado de dados falsos. Regra: **nunca ativar demo em ambiente operacional**, especialmente durante aceites, verificação facial e geração de documentação.

A eventual configuração de `USE_MOCKS` e troca API/mock é **proposta futura**, não deve substituir as consultas reais existentes durante ajustes de UI. Caso se criem cenários sintéticos para testes, isolá-los por serviço, separar claramente ambientes e preservar evidências reais fora do alcance dos mocks.

## 19. TanStack Query, cache e invalidação

- Query keys incluem domínio, filtros, obra autorizada, usuário/sessão e período quando material.
- Após alteração de solicitação, retirada, Vale, importação, vínculo ou documento, invalidar as consultas realmente afetadas.
- Não fazer atualização otimista de entrega, biometria, custo ou Vale sem regra e recuperação comprovadas.
- Não persistir dados biométricos, custos operacionais restritos ou tokens em cache compartilhado/local inseguro.
- Limpar consultas sensíveis ao logout ou mudança de perfil/obra.
- Limite de 500 em listagens não é paginação: nunca informar “total carregado” sem `count` confiável.
- `retry` deve distinguir falha de leitura transitória de mutação não idempotente.

## 20. Listagens e operações CRUD

- Formulário de solicitação admite **múltiplos EPIs**, mas resulta em **uma retirada e um aceite** de cada vez segundo Q-01.
- Correção de solicitação devolvida conserva a numeração e histórico.
- Estoque indisponível mantém a solicitação em acompanhamento; não executar cancelamento automático.
- Ação de exclusão/substituição sempre exige confirmação e justificativa se a regra assim definir.
- Ação pendente bloqueia envio repetido no cliente, mas somente a resposta persistida determina sucesso.
- Tabelas/listas têm `loading`, `empty`, `error`, `forbidden`; falha de consulta não é lista vazia.
- Listas grandes exigem contrato de paginação/consulta completo; cliente não deve criar “páginas” locais sobre 500 registros como se abrangessem o banco.

## 21. DataTable e mobile

| Tela | Desktop | Tablet | Mobile |
|---|---|---|---|
| Solicitações | Tabela com filtros e ações | Colunas centrais, ações agrupadas | Card por solicitação, filtro em sheet |
| Retiradas | Tabela com colaborador/data/status | Menos colunas | Histórico em cards |
| Auditoria | Tabela de eventos e integridade | Colunas principais | Card com evento e protocolo |
| Documentos | Tabela de documentos e filtros | Grid/lista reduzida | Card com ação de visualizar |
| Administração | Tabela com associações e status | Painéis/abas | Seções e ações compactas |

**Mesmos filtros, mesmos dados, mesmas permissões** entre tabela e CardList. Impedir perda de contexto ao abrir detalhe/voltar. Em tablet/mobile, ações destrutivas ou de aceite devem permanecer deliberadas e identificáveis, não apenas ícones sem label.

## 22. Formulários, validações e máscaras

- Reusar React Hook Form/Zod **se já empregados no módulo**; dependências instaladas não comprovam uso uniforme.
- Unificar visualmente `FormField`, `FormLabel`, `FormError`, `FormActions` sem reescrever schema/validações de negócio automaticamente.
- Seleção de colaborador, obra e EPI pode exigir combobox com busca remota, debounce e loading, quando a API fornecer dados.
- Quantidade: validar tipo/unidade conforme catálogo SIGOB; não inventar limites sem regra.
- R.E.: **não impor numérico** sem decisão do RH, devido a dúvida registrada na importação.
- Datas em `pt-BR`; preservar tipo ISO na camada de dados quando apropriado; moeda apenas para SMS/Gestor e de acordo com backend.
- Erros inline sem apagar campos; rejeições de importação precisam exibir conteúdo de retorno real.
- Campo de arquivo: feedback de upload, tipo/tamanho aceitos vindos da política técnica, não supostos.

## 23. Erros, mensagens e feedback

| Erro/condição | Comportamento frontend correto | Implementação reportada a revisar |
|---|---|---|
| Falha da consulta | `ErrorState` com retry | Diversas listagens retornam `[]` |
| Sem resultados válidos | `EmptyState` com limpa-filtros | Pode estar confundido com erro |
| 401 / sessão expirada | Reautenticação | Bootstrap e offline-session |
| 403 / sem acesso | Ocultar dados, bloquear tela/ação | Guard/menu não substitui RLS |
| 404 real | Recurso não existe | Detalhe pode confundir com falha |
| Conflito 409 | Informar alteração de estado | Não concluir novamente |
| 422 / validação | Mensagens por campo | Verificar módulos de formulário |
| Falha 500/503 | Erro operacional compreensível | Não exibir zero financeiro |
| Biometria falhou | Explicar falha sem aceitar entrega | Mensagens legadas relatadas |
| Offline | Banner e indisponibilidade de aceite | Fila legada crítica |
| Provedor e-mail aceitou | “Envio solicitado/aceito” | Não afirmar entregue sem prova |

Usar Sonner para feedback simples, alerta persistente para problemas críticos, diálogo de confirmação para ações sensíveis. Dados privados e stack traces não devem aparecer em toasts, erros públicos ou logs de navegador.

## 24. Tipos e contratos

**Tipos compartilhados recomendados:** `SessionUser`, `Role`, `WorksiteRef`, `PaginatedResult`, `AppError`, `OperationResult`, `FileEvidenceRef`, `ConnectionState`. **Tipos de domínio recomendados:** `Solicitacao`, `SolicitacaoItem`, `Retirada`, `Aceite`, `BiometricAttempt`, `ValeDesconto`, `Documento`, `EventoAuditoria`, `CatalogoEPI`, `PeriodoEPI`. Estes nomes são de análise, não schema efetivo do banco.

Preservar tipos gerados pelo SDK e revisar `src/integrations/supabase/` antes de inventar DTOs; mapear as assinaturas RPC existentes em interface especializada quando isso melhorar segurança e testabilidade.

## 25. Dashboards, custos e documentos

- Não renderizar dado financeiro com fallback zero após exceção; zero só quando retornado e comprovado.
- Período, filtros, escopo de obra e origem de valor visíveis ao usuário autorizado.
- Comparação histórica exige decisão sobre vínculo/funcão na data; frontend não deve recalcular classificação histórica unilateralmente.
- Renderizar BRL com formatação adequada; cards devem suportar valores longos.
- Documentos emitidos preservam protocolo, QR e conteúdo probatório. UI de prévia/print não edita assinatura ou hash.
- Impressão A4 multipágina com teste em browser/PDF; controles de navegação devem ser ocultados no CSS de impressão.

## 26. PWA, offline e conectividade

`manifest.webmanifest` e `sw.js` estão relatados. A existência de Service Worker não autoriza funcionamento offline de todas as operações. Regra de Q-01: **sem conexão não cadastrar/verificar biometria nem concluir retirada digital**; apenas contingência física assinada, com registro posterior e evidência.

- UI mostra status de conexão e origem de dados locais.
- Pendência local não é confirmação de entrega.
- Cache de identificadores/documentos/biometria requer política aprovada, não implementar apenas para PWA.
- Sessão offline de 24h relatada: revisar política antes de confiar nela para acesso e direitos.
- Não ligar automaticamente filas legadas de aceite.
- Testar reconexão, atualização de cache, duplicidade e histórico, com dados sintéticos autorizados.

## 27. Configuração de ambiente e segurança de segredos

**Agora, no Lovable:** preservar arquivos e configurações existentes e não inserir segredos nos prompts. **Após exportação:** inventariar variáveis de ambiente, seus consumidores e níveis de sigilo; gerar `.env.example` por serviço somente com placeholders.

- Não expor service role, chaves secretas biométricas, credenciais SIGOB/Apdata, e-mail ou segredos de assinatura no frontend.
- Chaves client-side publicáveis, quando houver, exigem políticas de autorização servidor efetivas; anonimato não torna operação segura automaticamente.
- Não adotar `VITE_API_BASE_URL` como fonte de URL real enquanto não houver backend REST próprio aprovado.
- Não confundir browser runtime, SSR e Edge Functions ao mover arquivos e variáveis.
- Auditoria de Storage deve revisar tokens, URL assinada e expiração, mas não nesta fase de UI.

## 28. Acessibilidade e responsividade

| Objetivo | Critério objetivo | Status |
|---|---|---|
| Navegação por teclado | Todos os controles principais acessíveis, foco visível e ordem lógica | TESTE_PENDENTE |
| Contraste | Texto/status legíveis nos temas aplicáveis | TESTE_PENDENTE |
| Login mobile | 390×844 sem overflow e login funcional | Layout relatado; autenticação não exercitada |
| Solicitação mobile | Itens múltiplos, ações e validação acessíveis | TESTE_PENDENTE |
| Câmera/biometria | Estados/ações compreensíveis sem orientação exclusivamente visual | TESTE_PENDENTE |
| Modal | Foco preso/restaurado, rolagem, botão fechar | TESTE_PENDENTE |
| Tabela | CardList mobile, filtros e status mantidos | TESTE_PENDENTE |
| Documentos | A4 multipágina e leitura mobile da prévia | TESTE_PENDENTE |
| Gráficos | Legenda, período e alternativas de leitura | TESTE_PENDENTE |
| Offline | Banner inequívoco e ação digital bloqueada | TESTE_PENDENTE |

Preferir verificações em 360×800, 390×844, 768×1024, 1280×800 e 1440×900 como matriz proposta. Não afirmar homologação mobile antes dos testes.

## 29. Integrações externas na UI

| Sistema | O que pode aparecer na UI | O que NÃO deve ser prometido |
|---|---|---|
| Apdata | Última atualização, origem de vínculo, falha de atualização se o backend reportar | Sincronização contínua inexistente |
| SIGOB | Origem de catálogo, CA e custo conforme perfil | Estoque/valor atual quando feed não existe |
| Biometria | Estação conectada, pronta, falha, rejeição, verificação | Prova de vida certificada enquanto piloto |
| E-mail do Vale | Solicitação, aceitação e falha quando retornadas | “Entregue” sem callback/webhook de entrega |

Estados de provider devem vir de contratos reais. Não adicionar telas decorativas de “Conectar”, OAuth ou webhooks sem necessidade e autorização do produto.

## 30. Funcionalidades especializadas, motion e IA

Motion é limitado a loading, transição clara e feedback de ação, com redução de movimento. Não há evidência de chat, RAG, agentes, MCP ou IA generativa. A biometria é um domínio externo especializado e não justifica módulos ou interfaces de assistente virtual.

## 31. Testes frontend e regressões

### Plano mínimo de testes (proposto)

| ID | Cenário | Evidência de aceite |
|---|---|---|
| FE-T01 | Acesso com perfil e sem perfil válido | Login/erro/permissão corretos |
| FE-T02 | TST solicita vários EPIs | Uma solicitação válida e fluxo rastreável |
| FE-T03 | Correção de pedido devolvido | Mesmo número, histórico e feedback |
| FE-T04 | Falta de estoque | Pedido não cancelado automaticamente |
| FE-T05 | Almoxarife tenta concluir offline | Sem confirmação digital |
| FE-T06 | Biometria rejeitada/indisponível | Erro correto, sem aceite |
| FE-T07 | Duplo clique no aceite | UI não repete intenção e servidor evita duplicidade |
| FE-T08 | TST/Almoxarife navegam até URL financeira | Sem dados financeiros, inclusive na rede |
| FE-T09 | Gestor consulta obra alheia | Negado em rota e servidor |
| FE-T10 | SDK/RPC de lista falha | ErrorState, nunca EmptyState falso |
| FE-T11 | Dashboard financeiro falha | Mensagem de erro, nunca zero inventado |
| FE-T12 | Retirada/documento não encontrado | Diferenciar erro de rede de 404 |
| FE-T13 | Importação parcialmente rejeitada | Resultado verdadeiro e recuperável |
| FE-T14 | Ficha impressa com muitas linhas | A4 multipágina íntegro, QR legível |
| FE-T15 | Vale enviado ao provedor | Mensagem não afirma entrega sem confirmação |
| FE-T16 | Logout/mudança de obra | Cache sensível e navegação conforme sessão |
| FE-T17 | Mobile/formulários/teclado | Sem ações inacessíveis ou overflow |
| FE-T18 | Verificação de protocolo público | Apenas dados permitidos, sem enumerar PII |

**Ferramentas:** teste manual isolado e autorizado no Lovable para UX; Vitest/Testing Library e Playwright são recomendações técnicas posteriores, não ferramentas reportadas como instaladas. Execução de fluxos de entrega deve usar dados sintéticos e ambiente autorizado, nunca registros reais sem autorização operacional.

## 32. Build, execução e observabilidade

A-01 informa último `build OK` após mudanças de pacote, mas não há prova independente de compilação na versão atual. Antes de qualquer lote:

1. Inventariar `package.json`, lockfile, `vite.config.ts`, entradas TanStack SSR e variáveis usadas.
2. Registrar diferença introduzida durante a auditoria anterior.
3. Executar somente os scripts reais existentes e seguros; não inventar `typecheck` ou `test` no package.
4. Registrar build/lint/checks e erros anteriores para comparação, com escopo de UI.
5. Manter logs sem dados biométricos, imagens, tokens ou informações financeiras protegidas.

Os detalhes de healthcheck, reverse proxy, Docker/Compose, SSR runtime em produção, pipelines, monitoramento e hospedagem serão fechados na etapa técnica após exportação.

## 33. Exportação, higienização e repositório

### Fase A — ainda no Lovable (AGORA)

- Validar e corrigir visualmente os lotes aprovados.
- Não converter Bun para npm durante a correção visual se isso afetar o ambiente do Lovable.
- Não mover `src` ou `supabase` de lugar, nem migrar roteador ou SSR.
- Preservar os 13 caminhos existentes e chamadas SDK/RPC.
- Verificar diffs e testes visuais a cada lote.

### Fase B — exportação segura para repositório corporativo

- Exportar código, manifests, lockfile e histórico técnico disponível; não versionar segredos nem dumps contendo pessoas/biometria.
- Inventariar migrations, RPCs, RLS, triggers, Storage, Edge Functions, configurações de Auth e variáveis/integrações, respeitando direitos de acesso.
- Conferir se a cópia do código é suficiente para operar o runtime TanStack Start, **não presumir que exportação migra Cloud**.
- Criar baseline de build e verificar rotas, Auth, serviços e imports.
- Decidir com engenharia o destino das regras/serviços e o desenho de `/frontend`, `/backend` e infra.

### Fase C — normalização, somente após baseline aprovado

- **Package manager:** avaliar migração Bun→npm com `npm install` e `package-lock.json`, sem apagar o lock anterior antes de conferir equivalência de versões e build. Se houver incompatibilidade, registrar exceção ao padrão.
- **Runtime:** manter TanStack Start/SSR até decisão; `vite.config.ts` de SPA genérica não substitui configuração de servidor.
- **Routing:** manter TanStack Router e reavaliar apenas mediante justificativa/impacto/testes.
- **Dependências Lovable:** remover apenas as comprovadamente desnecessárias fora do editor e após build/testes; `lovable-tagger` não deve ser removido às cegas.
- **Porta/host:** configurar porta `5173`, host `0.0.0.0`, `strictPort` **somente se compatíveis com runtime SSR, serviços e Docker decididos**.
- **Pastas:** organizar serviços e frontend preservando localização do schema SQL/Cloud; não separar por mera estética.
- **Testes e container:** criar conforme backend/infra acordados, sem assumir aplicativo estático.

### Checklist de exportação

- [ ] Fonte atual, branch/snapshot e data documentados.
- [ ] Alterações da auditoria anterior identificadas.
- [ ] Arquivos de configuração e lock preservados.
- [ ] Não há `.env` real ou segredos em commits.
- [ ] `supabase/` e funções gerenciadas incluídos no inventário.
- [ ] Banco/dados/Storage/Auth possuem plano separado de backup/migração (se aplicável).
- [ ] Build reproduzível fora do Lovable.
- [ ] TanStack SSR e rotas funcionando no ambiente alvo.
- [ ] Testes de permissão, biometria, offline e documento planejados.
- [ ] Desvios e decisões arquiteturais documentados.

## 34. Handoff para backend, APIs e banco

| Domínio | Ponto de integração esperado | Dependência / validação |
|---|---|---|
| Auth/permissões | SDK/guarda/RLS/RPC | Ausência de perfil, multiobra, transferência e direitos especiais |
| Solicitações | RPCs e histórico | Transações, falta de estoque, devolução, cancelamento |
| Retiradas | RPC de aceite biométrico e trilha | Verificação única, sem reuso, sem legados de aceite |
| Contingência | Storage, hash, RPC | Ficha física, integridade e registro posterior |
| Periodicidade | Regras e snapshots | Data/obra/categoria histórica, referência de retirada anterior |
| Custos | SIGOB e snapshot no momento da entrega | Nunca retroagir sem correção auditável |
| Dashboards | Consultas financeiras por obra/perfil | Erro, total, recorte e temporalidade |
| Vale | RPC, PDF, e-mail | Não bloquear entrega; estados de envio e abono |
| Documentos | RPC/Storage/QR | A4, integridade, verificação pública limitada |
| Apdata | Receptor e coletor corporativo | Folhas, transferências, fotos, administrativos |
| SIGOB | Catálogo, CA, custo, movimento | Conciliação e ausência de estoque |
| PWA/offline | Cache e políticas | Nunca permitir validação digital offline |

**Contratos são candidatos ou reportados**, não uma proposta de endpoints REST definitivos. A autorização é a função de servidor e as regras históricas não podem ser reimplementadas como cálculos locais.

## 35. Rastreabilidade dos 37 requisitos

O catálogo de R-01 é mantido, sem renumeração. Os nomes e prioridades abaixo reproduzem o inventário funcional do catálogo; **não equivalem a requisitos formalmente aprovados**. A responsabilidade indica camada predominante, sem alterar o estado real.

| Requisito | Título | Prioridade | Camada/área principal |
|---|---|---|---|
| RF-001 | Autenticação e acesso corporativo | Must | Auth/Interface + Segurança |
| RF-002 | Restringir operações por perfil e obra | Must | RBAC/Servidor |
| RF-003 | Cadastrar solicitação de EPIs | Must | Solicitações/UI |
| RF-004 | Acompanhar solicitações e estados | Must | Solicitações/UI |
| RF-005 | Corrigir e reenviar devolução | Must | Solicitações/Servidor+UI |
| RF-006 | Iniciar atendimento no Almoxarifado | Must | Retiradas |
| RF-007 | Registrar falta de estoque e liberação | Must | Estoque/UI |
| RF-008 | Devolver ao TST para correção | Must | Solicitações/UI |
| RF-009 | Cancelar solicitação conforme estado | Must | Solicitações/Servidor |
| RF-010 | Consultar e avaliar periodicidade | Must | Periodicidade/Servidor+UI |
| RF-011 | Gerenciar periodicidade e severidade | Must | Admin/Servidor |
| RF-012 | Cadastrar referência facial quando necessário | Must | Biometria/Integração |
| RF-013 | Verificar identidade facial no recebimento | Must | Biometria/Integração |
| RF-014 | Concluir retirada com único aceite | Must | Aceite/Servidor |
| RF-015 | Bloquear aceite digital offline | Must | Offline/UI+Servidor |
| RF-016 | Registrar entrega física em contingência | Must | Contingência/UI+Storage |
| RF-017 | Consultar histórico operacional de retiradas | Must | Histórico/UI |
| RF-018 | Preservar histórico de entrega | Must | Histórico/Banco |
| RF-019 | Administrar perfis e vínculos por obra | Must | Acesso/Admin+Apdata |
| RF-020 | Sincronizar colaboradores e vínculos via Apdata | Must | Apdata/Integração |
| RF-021 | Atualizar catálogo, CA e descrição via SIGOB | Must | SIGOB/Integração |
| RF-022 | Capturar custo SIGOB por entrega | Must | SIGOB/Custos |
| RF-023 | Conciliar movimentos/estoque com SIGOB | Must | SIGOB/Movimentação |
| RF-024 | Exibir indicadores financeiros por obra | Must | Dashboard/UI+Servidor |
| RF-025 | Comparar custos por função e obra | Should | Dashboard/Temporalidade |
| RF-026 | Gerar Vale Desconto por perda | Must | Vale/Servidor |
| RF-027 | Decidir abono ou não abono de Vale | Must | Vale/Gestor |
| RF-028 | Emitir e encaminhar Vale não abonado | Must | Vale/Edge+E-mail |
| RF-029 | Emitir ficha consolidada por colaborador | Must | Documentos/UI+Servidor |
| RF-030 | Auditar aceites, substituições e integridade | Must | Auditoria/UI+Servidor |
| RF-031 | Verificar documento por protocolo público | Must | Verificação/Público |
| RF-032 | Importar colaboradores sob controle | Should | Admin/Importação |
| RF-033 | Exibir status de conectividade e pendências | Must | Offline/UX |
| RF-034 | Consultar dados com paginação completa | Must | Listas/Paginação |
| RF-035 | Apresentar falhas operacionais diferenciadas | Must | Erros/UX |
| RF-036 | Preservar integridade na exportação e transição | Must | Exportação/Arquitetura |
| RF-037 | Produzir rastreabilidade técnica e operacional | Must | Auditoria/Qualidade |

**Pendência de consistência herdada:** o catálogo R-01 associa RF-012/RF-013 à integração de e-mail (`RI-005`), embora biometria seja `RI-004`; RF-028 também precisa de vínculo explícito com e-mail. Revisar essas associações com responsável pelo catálogo antes de sua aprovação; não corrigir silenciosamente nem reconfigurar serviços por causa da referência documental.

## 36. Matriz de implementação de UI no Lovable

| Lote | Área | Escopo permitido agora | Condição de aceite | Dependência técnica que não será alterada |
|---|---|---|---|---|
| UI-01 | Lista/erro global | Distinguir loading/empty/error/forbidden/not-found | Falha de RPC não exibe “nenhum registro” | Retry/contrato real |
| UI-02 | Dashboard | Mensagens de erro financeiro, fonte e período | Erro não equivale a R$ 0,00 | Sem recálculo financeiro |
| UI-03 | Tabelas | Adaptação mobile/filtros/limite real indicado | Sem paginação fictícia | Contrato server-side completo |
| UI-04 | Biometria | Textos/indicadores de câmera e status | Sem nomenclatura de assinatura legada | Motor e prova de vida |
| UI-05 | Pedidos/estoque | Status, motivos e contexto de devolução | Mesma numeração e informações reais | Máquina de estados |
| UI-06 | Offline | Aviso de indisponibilidade e origem local | Sem botão digital de conclusão offline | Fila legada e RPCs |
| UI-07 | Importação | Sucesso parcial/erros da resposta existente | Sem sucesso silencioso | Atomicidade e regra de R.E. |
| UI-08 | Documento | Tokens/Barlow/A4 e toolbar | Sem mudança de QR/hash/evidência | Integridade documental |
| UI-09 | AppLayout | Responsividade/foco/teclado/contraste | Header horizontal preservado | Guards server-side |
| UI-10 | Formulários | Disabled/loading, mensagens e recuperação | Sem duplo submit na UI | Idempotência do servidor |

**Execução:** um lote por prompt com arquivos/rotas explícitos e diff; interromper quando depender de alteração de banco, SQL, Edge Function, Auth, motor facial, RLS, Storage ou sistema corporativo.

## 37. Prompts operacionais por fase

### A — Lovable: corrigir um lote visual, sem alterar regra

```text
Trabalhe na aplicação existente “Central de EPIs MCM”.
Objetivo: aplicar somente o lote de interface [UI-XX] aprovado, nos arquivos/telas que forem identificados no projeto atual.

Conservar React/TanStack Start/Router, autenticação, RLS, RPCs, migrations, Edge Functions, Storage, biometria, cálculos e workflows de domínio.
Não introduzir nova biblioteca de roteamento, novo backend, mocks de custos, dados fictícios ou conclusão biométrica simulada.
Manter marca MCM e header horizontal. Para cores, usar tokens existentes no CSS; não inventar paleta oficial.

Aplicar responsividade, estados, acessibilidade e mensagens pertinentes ao lote. Erro de servidor não pode parecer lista vazia; zero financeiro não pode representar consulta falha.

Antes de editar: identificar arquivos e explicar risco. Executar apenas a alteração autorizada. Depois: mostrar diff resumido, resultado de build/testes disponíveis e checklist de validação por viewport.
Se precisar modificar regra ou serviço: BLOQUEADO_POR_DEPENDENCIA, sem executar a mudança.
```

### B — Revisão técnica após exportação (Codex/Claude ou equipe)

```text
Analise a cópia exportada da Central de EPIs MCM, inicialmente em modo somente leitura.
Inspecione TanStack Start/SSR, TanStack Router, imports, lockfile Bun, Vite 8, SDK de Auth/Storage, RPCs, SQL/RLS, Edge Functions e service worker.
Gere inventário de rotas, funções, dependências, variáveis, arquivos sensíveis, warnings, builds e testes necessários.
Não substitua Bun por npm, não mova diretórios e não crie um backend REST antes de registrar plano, diffs e risco de migração.
Apresente decisões e caminhos alternativos para manter ou migrar serviços gerenciados, preservando histórico, segurança e auditabilidade.
```

### C — Integração futura, somente após definição da arquitetura

```text
Implemente as camadas aprovadas de integração da Central de EPIs MCM usando contratos efetivamente validados.
Preserve autorizações por perfil/obra, integridade de entrega e prova biométrica exclusiva, snapshots históricos de CA/custo/periodicidade e trilha de eventos.
Documente entradas/saídas, erros, idempotência e testes. Não troque dados reais por mocks.
```

### D — Revisão independente do frontend

```text
Compare o código atual do frontend com os mapas de rotas, componentes, estados, permissões, formulários, dados, acessibilidade e responsividade documentados para a Central de EPIs MCM.
Classifique cada item: IMPLEMENTADO, PARCIAL, AUSENTE, SIMULADO, NAO_IDENTIFICADO ou REQUER_DECISAO.
Anexe referência de arquivo/linha e evidência de teste quando houver.
Não altere arquivos, dependências ou configurações durante esta revisão.
```

## 38. Decisões e riscos

| ID | Tema | Direção atual | Estado |
|---|---|---|---|
| FE-DEC-01 | Roteador | Manter TanStack Router atual | RECOMENDADO; aprovar |
| FE-DEC-02 | Runtime | Manter TanStack Start/SSR | RECOMENDADO; validar exportação |
| FE-DEC-03 | Package manager | Bun no Lovable; npm após exportação se compatível | REQUER_DECISAO técnica |
| FE-DEC-04 | Organização de pastas | Não mover antes da exportação; decidir depois do baseline | RECOMENDADO |
| FE-DEC-05 | Paginação | Server-side após contrato real | PENDENTE backend |
| FE-DEC-06 | Perfil ausente | Não assumir ALMOXARIFE ativo | REQUER_REVISAO com servidor |
| FE-DEC-07 | Aceite biométrico legado | Impedir caminhos indevidos após decisão de migração | CRÍTICA pendente |
| FE-DEC-08 | Offline/PWA | Consultas e preparação restritas; sem digital offline | Necessidade declarada; enforcement pendente |
| FE-DEC-09 | Política de cache | Segregar usuário/obra e não persistir biometria | REQUER_REVISAO |
| FE-DEC-10 | Históricos/custos | Snapshots e correções auditáveis | REQUER_DECISAO negócio/engenharia |
| FE-DEC-11 | Vale Desconto | Não impedir entrega de EPI | Regra declarada; conflito na implementação |
| FE-DEC-12 | Migração Cloud | Manter, migrar parcialmente ou substituir | NÃO_DECIDIDO |
| FE-DEC-13 | Segurança de verificação pública | Exibir mínimo e evitar enumeração | REQUER_AUDITORIA |
| FE-DEC-14 | Metas de performance | Definir SLO e dados volumétricos | NAO_IDENTIFICADO |

## 39. Critérios de aceite, maturidade e entrega

**Maturidade frontend atual estimada:** `Nível 3 parcial — API integrada`, sob ressalva: não foram feitos os testes negativos, visuais e E2E que permitiriam classificação de homologação/produção. **Objetivo antes de exportar:** interface estável, acessível e com build funcional no Lovable, sem regressão; não declarar nível 4 completo sem cobertura de segurança e testes mínimos.

| ID | Critério | Situação |
|---|---|---|
| CA-FE-01 | Mapa de 13 rotas e fichas com contexto de acesso | Atendido no documento; inspeção pendente |
| CA-FE-02 | 37 requisitos rastreados a áreas do frontend | Atendido no documento |
| CA-FE-03 | Roteador/runtime preservados até decisão | Especificado |
| CA-FE-04 | Layout MCM e tokens reutilizados | Especificado; CSS real a conferir |
| CA-FE-05 | Status e erros não confundem falha/zero/vazio | Implementação pendente |
| CA-FE-06 | Lista mobile preserva ações e filtros | Implementação/teste pendentes |
| CA-FE-07 | Ações por perfil e obra reforçadas no backend | Teste negativo pendente |
| CA-FE-08 | Biometria offline não conclui retirada | Teste de frontend e enforcement pendentes |
| CA-FE-09 | Custo não trafega para TST/Almoxarife | Teste rede/backend pendente |
| CA-FE-10 | Logs e feedback não expõem dados sensíveis | Revisão pendente |
| CA-FE-11 | Impressão e verificação pública testadas | Pendente |
| CA-FE-12 | Estado da integração/e-mail não é simulado | Pendente |
| CA-FE-13 | Diffs/testes de cada lote Lovable registrados | Planejado |
| CA-FE-14 | Código exportado compila fora do Lovable | Pendente exportação |
| CA-FE-15 | Supabase/SQL/Edge/Storage possuem inventário e plano | Pendente exportação/engenharia |
| CA-FE-16 | Arquitetura futura não é introduzida sem decisão | Especificado |
| CA-FE-17 | Documentação evita identidade de terceiros | Verificação automática concluída |

## 40. Próximos passos

1. Revisar e aprovar contrato de Design System e mapa de frontend, especialmente estados de biometria, offline, custos e autoria das decisões.
2. Executar verificação somente leitura de paleta, fonte, componentes e estado compilável atual no Lovable; não repetir alterações automáticas de dependências.
3. Selecionar o primeiro lote de UI de baixo risco, produzir prompt neutro e aplicar apenas nos arquivos autorizados.
4. Validar visual e funcionalmente o lote em desktop, tablet, mobile e perfis adequados; colher diff e evidências.
5. Repetir por lotes; registrar bloqueios técnicos separadamente.
6. Aprovar a interface estabilizada e exportar para GitHub preservando lockfile, runtime, migrations, funções e inventário de serviços.
7. Após exportação, executar auditoria técnica independente e escolher arquitetura, backend, APIs, banco, segurança, integração, testes e infraestrutura.

**Condição de avanço:** nenhuma correção de UI deve exigir migração silenciosa de dados, autorização, cálculos, biometria ou regras já existentes.

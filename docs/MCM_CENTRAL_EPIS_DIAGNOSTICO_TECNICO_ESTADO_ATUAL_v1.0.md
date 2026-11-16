# CENTRAL DE EPIs MCM — DIAGNÓSTICO TÉCNICO DO ESTADO ATUAL

> **Documento:** diagnóstico técnico e funcional do estado atual da aplicação  
> **Versão do documento:** 1.0 — minuta para validação  
> **Data de referência:** 12/11/2026  
> **Organização:** MCM  
> **Origem da aplicação:** Lovable, com serviços gerenciados de autenticação, banco, armazenamento e funções  
> **Profundidade:** profunda, com ressalva de evidências indiretas  
> **Estado de aprovação:** EM REVISÃO — não autoriza implementação, migração ou produção

## Controle de fontes, escopo e limites de confiança

Este documento consolida **duas fontes fornecidas pelo projeto**:

- **Q-01 — Questionário do idealizador:** objetivos, usuários, regras, integrações, expectativas e critérios de conclusão declarados. Tem autoridade para descrever a **intenção de negócio**, mas não prova implementação no código.
- **A-01 — Auditoria técnica emitida pelo Lovable em 12/11/2026:** inspeção declarada de arquivos, migrations, metadados e estruturas do Cloud, testes limitados da tela de acesso e registro de compilação. Tem valor como **relato técnico de auditoria**, mas seu conteúdo ainda não foi confrontado independentemente com o repositório exportado e os ambientes gerenciados.

**Nível de evidência:** (1) *declarado pelo idealizador*; (2) *identificado no relatório do Lovable com referência de código/estrutura*; (3) *inferido ou recomendado por esta consolidação*. Sempre que o relatório usa “IMPLEMENTADO”, isso significa **implementação declarada ou estrutura identificada**, não homologação ponta a ponta. Os caminhos e números de linha reproduzem as evidências indicadas em A-01; **não representam inspeção independente de nosso lado**.

**Alterações durante a auditoria:** apesar da instrução de somente leitura, A-01 informa alterações em `src/routes/_authenticated/documentos.emitidos.$documentoId.tsx`, `src/routes/__root.tsx`, `package.json`, `bun.lock`, além de atualização de pacotes. O build final foi relatado como aprovado em 12/11/2026, às 12:00:58 UTC. Devem ser registrados o diff, as versões anteriores, o motivo e a validação em ambiente isolado antes de qualquer exportação/migração.

**Não disponível até esta versão:** código-fonte exportado, repositório Git com diff verificável, acesso independente ao Cloud, configurações efetivas de produção, testes autenticados de ponta a ponta, código do motor biométrico local e validação jurídica/LGPD. Essas ausências limitam a conclusão operacional.

---

## 0. Síntese estruturada do estado atual

```yaml
state_audit_blueprint:
  projeto: "Central de EPIs MCM"
  origem: "Lovable com Cloud gerenciado"
  tipo: "sistema corporativo interno, controle de EPIs"
  fase: "aplicação existente com integração parcial"
  maturidade_global_reportada: "Nível 4 — integração parcial"
  maturidade_global_validacao_independente: "PENDENTE"
  profundidade: "profunda documental"
  frontend: "IMPLEMENTADO no código, com limitações de UX e verificação"
  backend: "IMPLEMENTADO/PARCIAL por PostgreSQL, RPCs e funções gerenciadas"
  banco: "IMPLEMENTADO no Cloud; 32 tabelas relatadas"
  migrations: "31 relatadas; replay não exercitado"
  api: "RPCs e funções reais relatadas; contratos formais incompletos"
  autenticacao: "real no código; configuração e fluxo produtivos não homologados"
  autorizacao: "RLS/RPCs relatadas; testes negativos por perfil pendentes"
  armazenamento: "4 buckets privados relatados"
  biometria: "PARCIAL; motor externo não auditado"
  integracoes_apdata_sigob: "PARCIAL/PENDENTE"
  email_vale: "PARCIAL; aceite do provedor não comprova entrega"
  testes_automatizados: "AUSENTE no inventário relatado"
  observabilidade: "PARCIAL"
  infraestrutura_independente: "AUSENTE no material relatado"
  modo_offline: "PARCIAL, com caminhos legados críticos"
  dados_mockados: "demonstracao biometrica; demais exemplos não confirmados"
  hardcoded: "periodicidade inicial, limites de consulta e outros parâmetros"
  frontend_framework: "React 19 + TanStack Start/Router/Query + Vite 8"
  backend_framework: "PostgreSQL com RPC, Auth/Storage gerenciados e funções Deno"
  package_manager_atual: "Bun"
  router_atual: "TanStack Router"
  motion_relevante: "NAO_IDENTIFICADO"
  orquestracao_de_ia: "NAO_IDENTIFICADO; reconhecimento facial não prova LLM/agentes"
  prontidao_evolucao: "SIM, com decisões e testes de preservação"
  prontidao_producao: "NÃO COMPROVADA / BLOQUEADA para homologação corporativa plena"
  decisao_arquitetural_critica: "evoluir Cloud atual ou migrar seletivamente serviços"
  recomendacao_principal: "preservar regras existentes; validar código e Cloud; decidir caminhos legados, biometria, histórico e integrações"
```

### Leitura executiva

A-01 identificou **13 telas de conteúdo, 32 tabelas com RLS habilitada, 31 migrations SQL, quatro buckets privados e duas funções externas em código**. Existem login real, persistência, regras transacionais de pedidos, retiradas, aceites, documentos e Vales Desconto. Assim, **não é correto tratar a aplicação como frontend sem backend**. Por outro lado, a prova de funcionamento integrada com Apdata, SIGOB, biometria definitiva, e-mail e controles operacionais **não foi produzida**. A prioridade é validar e preservar o que existe, resolver divergências críticas e decidir arquitetura futura antes de portar componentes.

---

## 1. Visão geral do projeto

| Campo | Conteúdo | Fonte | Condição |
|---|---|---|---|
| Nome funcional | Central de EPIs MCM | Q-01, A-01 | Confirmado no contexto |
| Objetivo | Digitalizar solicitação, atendimento, entrega, confirmação, periodicidade, documentação e indicadores de EPIs | Q-01 | Declarado |
| Problema | Processos manuais, fichas físicas, baixa rastreabilidade, dados dispersos e controle insuficiente de custos | Q-01 | Declarado |
| Público operacional | TST, Almoxarife, SMS e Gestor de Obra | Q-01 | Declarado |
| Colaborador recebedor | Participa da identificação/entrega; sem login obrigatório | Q-01 | Declarado |
| Administrativo | Destinatário de Vale Desconto; sem acesso operacional obrigatório | Q-01 | Declarado |
| Principais fontes corporativas | Apdata e SIGOB | Q-01 | Dependências de negócio |
| Estado técnico | Aplicação já integrada parcialmente ao Cloud | A-01 §2, §10–12 | Relatado, não homologado |
| Critério de conclusão | Deploy corporativo, banco produtivo, integrações, biometria, e-mail, segurança, testes e auditoria | Q-01 | Não comprovado |

**Fronteira funcional:** Q-01 especifica o comportamento esperado. A-01 documenta apenas o comportamento/estrutura encontrado. Divergências de fluxo serão registradas como decisões e não resolvidas silenciosamente durante implementação.

## 2. Inventário de arquivos e estrutura

Estrutura relatada em A-01 §3, resumida sem assumir diretórios inexistentes:

```text
/
├── package.json
├── bun.lock
├── bunfig.toml
├── deno.lock
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
├── AGENTS.md
├── README.md
├── INTEGRACAO-APDATA.md
├── INTEGRACAO-BIOMETRIA.md
├── CUSTOS-SIGOB.md
├── EMAIL-VALE-DESCONTO.md
├── public/
│   ├── favicon.png
│   ├── manifest.webmanifest
│   ├── robots.txt
│   └── sw.js
├── src/
│   ├── router.tsx
│   ├── start.ts
│   ├── server.ts
│   ├── styles.css
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── index.tsx
│   │   ├── verificar-documento.$protocolo.tsx
│   │   └── _authenticated/
│   ├── components/
│   │   ├── app-layout.tsx
│   │   ├── marca-mcm.tsx
│   │   ├── biometria-piloto.tsx
│   │   ├── offline-status.tsx
│   │   ├── qr-code.tsx
│   │   └── ui/ (46 arquivos relatados)
│   ├── hooks/
│   ├── lib/
│   ├── integrations/supabase/
│   └── vendor/qrcode/
└── supabase/
    ├── config.toml
    ├── migrations/ (31 arquivos SQL relatados)
    └── functions/
        ├── biometria-real/index.ts
        └── enviar-vale-desconto/index.ts
```

| Local | Papel identificado | Status | Referência de A-01 |
|---|---|---|---|
| `src/router.tsx` | Roteador e cliente de consultas | IMPLEMENTADO | §3, linhas 1–17 |
| `src/routes/__root.tsx` | Shell HTML, erros, notificações e service worker | IMPLEMENTADO | §3 |
| `src/start.ts`, `src/server.ts` | Entrada de requisições e SSR | IMPLEMENTADO | §3 |
| `src/routes/_authenticated/route.tsx` | Guarda e layout de rotas autenticadas | IMPLEMENTADO | §3 |
| `src/hooks/use-sessao.ts` | Carregamento de sessão/perfil | IMPLEMENTADO | §3, §9 |
| `src/lib/offline-*` | Catálogos, filas e sessão local | IMPLEMENTADO, com riscos | §3, §8 |
| `src/integrations/supabase/` | Cliente e tipos de serviços gerenciados | IMPLEMENTADO | §3, §10 |
| `supabase/migrations/` | Estrutura e regras de negócio persistentes | IMPLEMENTADO, replay pendente | §3, §12 |
| `supabase/functions/biometria-real/` | Validação de envelope biométrico | PARCIAL operacional | §10 |
| `supabase/functions/enviar-vale-desconto/` | Geração/envio de PDF e e-mail | PARCIAL operacional | §10 |
| Testes automatizados próprios | Não identificados | AUSENTE no inventário | §3, §16 |
| Infraestrutura por contêiner | Não identificada | AUSENTE no inventário | §16 |

**Avaliação:** a aplicação tem estrutura real de backend gerenciado; a ausência de `/backend` não significa ausência de backend. Em contrapartida, funções de domínio dispersas entre tela, client SDK, RPC SQL e serviços externos elevam o risco de migração inadvertida de contratos. Arquivos extensos foram relatados: 1.662, 1.381 e 1.212 linhas, sem identificação única de nomes para esses tamanhos em A-01 §18; confirmar durante inspeção direta.

## 3. Organização do repositório, ambientes e higienização técnica

| Item | Estado relatado | Análise / encaminhamento |
|---|---|---|
| Diretório `/frontend` | Não existe | Reorganização apenas após decidir runtime e modelo de deploy |
| Diretório `/backend` | Não existe | Backend atual existe em SQL/RPC e funções; avaliar substituição seletiva |
| Dockerfiles de desenvolvimento/produção | Não encontrados | Necessários somente se aprovado deploy por contêiner |
| `docker-compose.dev.yml`, `docker-compose.prod.yml` | Não encontrados | Preparar após arquitetura e serviços escolhidos |
| `.env.example` por camada | Não encontrado | Criar documentação de variáveis sem segredos, quando migrar |
| `.gitignore`, `.dockerignore` | Proteção não demonstrada | Conferir no código exportado e bloquear segredos |
| `bun.lock` e `deno.lock` | Presentes | Correspondem ao runtime atual; não apagar antes de decidir migração |
| `package-lock.json` | Não encontrado | Adoção de npm é decisão futura com avaliação de compatibilidade |
| Vite | `host: "::"`, porta `8080`, `strictPort: true` no sandbox | Configuração atual não implica erro produtivo; adaptar a ambiente escolhido |
| TanStack Router | Presente e usado | Preservar inicialmente; evitar migração cosmética de roteador |
| `lovable-tagger` / `componentTagger` | Não encontrados | Nenhuma remoção necessária com base no inventário |
| Configuração Playwright própria | Não encontrada | Planejar E2E conforme fluxos críticos |
| Funções Deno | Presentes | Avaliar portabilidade e dependências remotas |
| PWA / service worker | Presente, com comportamento dependente do domínio | Verificar exportação e política offline |

**Decisão estrutural pendente:** manter Cloud e evoluir integrações/controles, adotar nova camada de API sobre o banco existente, ou migrar progressivamente Auth/Storage/RPCs para infraestrutura própria. A mera conversão para diretórios separados não é equivalente a um plano de migração. A preservação de RLS, `auth.uid()`, políticas, funções `SECURITY DEFINER`, transações, triggers, arquivos e evidências deve ser provada em ambiente descartável antes de qualquer corte.

**Desvio de escopo ocorrido:** A-01 declara alterações para corrigir compilação e atualizar dependências. Antes de prosseguir, exigir diff dos quatro arquivos, histórico dos pacotes TanStack e validações de regressão; não presumir que o build prova compatibilidade funcional.

## 4. Stack técnica identificada

| Tecnologia | Versão relatada | Papel | Confiança |
|---|---|---|---|
| React / React DOM | `^19.2.0`; lock `19.2.8` | Interface | Alta no relatório |
| TanStack Start | Atualizada de `1.168.32` para `1.168.60` | Runtime da aplicação/SSR | Alta no relatório |
| TanStack Router | Atualizada de `1.170.18` para `1.170.41` | Roteamento por arquivo | Alta no relatório |
| Plugin do roteador | Atualizado de `1.168.23` para `1.168.42` | Geração de rotas | Alta no relatório |
| TanStack Query | `^5.101.1`; lock `5.101.4` | Cache e requisições | Alta no relatório |
| Vite | `8.1.5` | Build/dev server | Alta no relatório |
| TypeScript | `^5.8.3`; lock `5.9.3` | Tipos, com opções estritas | Alta no relatório |
| Tailwind CSS | `^4.2.1`; lock `4.3.3` | Estilos | Alta no relatório |
| SDK de dados/Auth do Cloud | `^2.116.0` | Auth/PostgreSQL/Storage/funções | Alta no relatório |
| Radix/shadcn | Vários | UI | Alta na presença, detalhes não completos |
| Recharts | `^2.15.4` | Dashboards | Alta no relatório |
| SheetJS | `xlsx-0.20.3` via URL | Planilhas | Alta no relatório |
| pdf-lib | `1.17.1` via import remoto | PDF de Vale Desconto | Alta no relatório |
| Sonner / Lucide | `^2.0.7` / `^0.575.0` | Toasts e ícones | Alta no relatório |
| React Hook Form / Zod | `^7.71.2` / `^3.25.76` | Dependências disponíveis, uso detalhado não comprovado | Média |
| Bun | `bun.lock`, `bunfig.toml` | Package manager atual | Alta no relatório |
| Deno | `deno.lock`, funções | Runtime de funções externas | Alta no relatório |
| Nitro / configuração Lovable | `3.0.260603-beta` / `2.26.5` | Execução/integração de plataforma | Alta no relatório |

**Não identificados no inventário:** Axios, React Router DOM, Playwright próprio e catálogo OpenAPI. Confirmar versões em commit/lockfile antes de publicar qualquer matriz de compatibilidade.

## 5. Auditoria do frontend

**Situação:** telas com autenticação, consultas reais via SDK/RPC, formulários e ações de domínio. Não corresponde a aplicativo com mocks generalizados. Contudo, A-01 indica (a) 500 registros como limite de consulta em telas importantes, (b) erros tratados como listas vazias ou itens “não encontrados”, (c) módulos de grande dimensão, (d) estados offline legados, (e) divergências de orientação biométrica, (f) ausência de suíte de regressão automatizada.

| Aspecto | Estado | Evidência reportada | Ação sem alterar regra |
|---|---|---|---|
| Modularidade | PARCIAL | Arquivos grandes, ações concentradas | Inventariar responsabilidades por domínio |
| Roteamento | IMPLEMENTADO | `createFileRoute`, TanStack Router | Preservar até decisão técnica fundamentada |
| Cache de dados | IMPLEMENTADO | TanStack Query | Testar invalidação, erros e paginação |
| Serviços de domínio | PARCIAL | SDK/RPC em consumidores, libs e functions | Mapear contratos reais antes de criar API nova |
| Mocks isolados | PARCIAL | Adapter de biometria demo explícito | Impedir uso demo em operação real |
| Tratamento global de erros | PARCIAL | Root e bibliotecas de erros | Distinguir falha de vazio nos módulos |
| Formulários | IMPLEMENTADO em módulos principais | Solicitações/admin | Testar validação e atomicidade de gravações |
| Autorização no frontend | IMPLEMENTADO visualmente | Menus/guards | Não substituir verificação de RLS/RPC |
| Uso offline | PARCIAL | IndexedDB e `offline-*` | Separar ações permitidas de legados |

## 6. Design system e consistência visual

**Existência relatada:** identidade MCM, cores/tokens semânticos, temas claro/escuro, diálogos, tabelas, componentes UI, notificações e CSS para impressão A4 (`src/styles.css:12–120,142–193`). O layout usa cabeçalho horizontal (`src/components/app-layout.tsx`); uma sidebar de catálogo não é empregada.

| Área | Situação relatada | Lacuna |
|---|---|---|
| Identidade MCM | IMPLEMENTADO | Validar asset e fontes exportados |
| Tokens | IMPLEMENTADO/PARCIAL | Cores diretas em documento emitido |
| Tipografia | PARCIAL | Barlow declarada, carregamento não identificado |
| Componentes base | IMPLEMENTADO | Verificar consistência e redundâncias |
| Impressão | IMPLEMENTADO em CSS | Não testada multipágina |
| Responsividade | PARCIALMENTE VERIFICADA | Somente login inspecionado em desktop e mobile |
| Acessibilidade | NAO_IDENTIFICADO | Teclado, contraste, leitor de tela e foco não testados |
| Mensagens biométricas | PARCIAL | Resquícios textuais de assinatura/offline antiga |

**Evidências:** A-01 §6 e `documentos.emitidos.$documentoId.tsx:125–185`, `biometria-piloto.tsx:223,273`.

### 6.1 Motion e microinterações

Não há evidência suficiente de motion avançado, Lottie, animações de scroll ou padrão de redução de movimento. `NAO_IDENTIFICADO`. Estados de loading, câmera, erros e feedbacks de biometria devem receber avaliação de UX/acessibilidade normal. **Não é necessária especificação especializada de animações apenas com base neste relatório.** Reavaliar se o código exportado evidenciar dinâmica relevante.

## 7. Mapeamento de páginas

A-01 §5 confirma **13 telas de conteúdo**; arquivos parentais de auditoria/documentos/retiradas são estruturas de navegação, não telas adicionais.

| Tela / rota | Perfis reportados | Ações/dados | Estado e limite | Evidência |
|---|---|---|---|---|
| Acesso — `/` | Público | Login e criação de acesso | IMPLEMENTADO; bootstrap divergente | `src/routes/index.tsx:67–72,90–170` |
| Dashboard — `/dashboard` | SMS, Gestor | Indicadores, obras, custos, Vales | IMPLEMENTADO; dados dependem ingestão | `dashboard.tsx:373–539` |
| Solicitações — `/solicitacoes` | TST, SMS, Almoxarife | Criar, corrigir, devolver, atender, estoque | IMPLEMENTADO; limite 500 | `solicitacoes.tsx` |
| Histórico — `/retiradas` | Almoxarife, SMS | Listar retiradas | IMPLEMENTADO; limite 500 | Rota relatada em A-01 §5 |
| Retirada — `/retiradas/$retiradaId` | Operacionais, SMS; concluir só Almoxarife | Conferir, biometria, aceite | PARCIAL operacional; motor externo | `retiradas.$retiradaId.tsx:317–355` |
| Auditoria — `/auditoria` | SMS | Filtrar eventos/aceites | IMPLEMENTADO; limite 500 | `auditoria.index.tsx:152–157` |
| Dossiê — `/auditoria/$aceiteId` | SMS | Verificar integridade, invalidar/substituir | IMPLEMENTADO no código | `auditoria.$aceiteId.tsx:108–238` |
| Substituição — `/substituicao/$aceiteId` | SMS | Substituir retirada | IMPLEMENTADO via RPC | Rota e RPC relatadas |
| Documentos — `/documentos` | SMS | Emitir ficha individual/consolidada | IMPLEMENTADO; cobertura dependente evidências | `documentos.index.tsx:179–205` |
| Documento — `/documentos/emitidos/$documentoId` | SMS | Ver, QR e imprimir | IMPLEMENTADO; PDF via navegador | `documentos.emitidos.$documentoId.tsx` |
| Biometria — `/biometria` | SMS | Configurações/participantes | PARCIAL produtivo | `biometria-piloto.tsx` e rota |
| Administração — `/admin` | SMS | Obras, pessoas, periodicidade, acessos | IMPLEMENTADO; importação não atômica | `admin.tsx:821–925` |
| Verificação — `/verificar-documento/$protocolo` | Público | Consulta técnica de protocolo | IMPLEMENTADO; revisar exposição | `verificar-documento.$protocolo.tsx:20–39` |

**Matriz complementar de estados:** login com carregamento/erro; auditoria e verificação pública com erros explícitos; solicitações, histórico e diversos cadastros com erro possivelmente confundido com lista vazia; detalhe com “não encontrada” quando a consulta falha. Estados visuais de todas as telas autenticadas não foram exercitados.

## 8. Componentes relevantes

| Componente/estrutura | Categoria | Local e uso | Risco ou observação |
|---|---|---|---|
| `app-layout.tsx` | Layout | Cabeçalho e menus por perfil | Divergência entre ocultar menu e autorizar rota |
| `marca-mcm.tsx` | Branding | Logo oficial | Validar asset na exportação |
| `biometria-piloto.tsx` | Domínio | Captura/cadastro local | Textos legados e dependência do serviço externo |
| `offline-status.tsx` | Domínio | Estado e sincronização offline | Caminho legado de aceites |
| `qr-code.tsx`, `src/vendor/qrcode/` | Documento | QR de verificação | Verificar hash/protocolo e destinatário |
| `status-badge.tsx` | UI/domínio | Estados dos processos | Padronizar nomenclatura sem alterar estados |
| `src/components/ui/` | Biblioteca UI | 46 arquivos relatados | Alguns podem não ter consumidores; confirmar antes de remover |
| Bibliotecas de periodicidade | Domínio | Cálculo e consulta | Consistência com RPC e instantâneo histórico |
| Bibliotecas de documentos | Domínio | Emissão, evidências e impressão | Integridade e versão do documento |
| Bibliotecas offline | Infra frontend | Cache, fila e sessão | Duas implementações IndexedDB citadas |

**Localização de componentes e props específicas:** sem acesso direto ao repositório, a relação acima não substitui um inventário exaustivo de importações, `props` e consumidores. `NAO_IDENTIFICADO` para esses campos não fornecidos por A-01.

## 9. Rotas e navegação

- Arquitetura de rotas: **TanStack Router por arquivos**.
- Guarda: `src/routes/_authenticated/route.tsx` com sessão online e contingência offline.
- Erros e 404: `src/routes/__root.tsx`.
- Menu condicionado a perfil: `src/components/app-layout.tsx:65–117`.
- Páginas de detalhe e emissão acessíveis por ações de listagens, sem menu próprio.
- Telas **Lotes**, **Meus Lotes** e **Simulação SIGOB** não existem como páginas atuais, embora tabelas legadas permaneçam.
- Gestor não recebe link para Solicitações, porém A-01 não identificou redirecionamento de perfil equivalente ao Dashboard nessa rota; restrição real depende de políticas/RPCs.
- URLs/estados específicos `/401`, `/403`, `/500`, `/offline`, `/maintenance`: **NAO_IDENTIFICADO**, exceto handling genérico de erro/404.
- Teste direto de navegação manual e perfil: **NÃO EXECUTADO**.

## 10. Autenticação e sessão

| Controle | Situação | Evidência indireta | Pendência |
|---|---|---|---|
| Login por credenciais | IMPLEMENTADO | `index.tsx:97–119` | Testar credenciais/perfis de homologação |
| Criação de acesso | IMPLEMENTADO no código | Mesma rota | Governar aprovação e confirmação de e-mail |
| Carregar usuário/perfil | IMPLEMENTADO | `use-sessao.ts:15–38` | Tratar perfil ausente sem concessão inferida |
| Proteção de rotas | IMPLEMENTADO | `_authenticated/route.tsx:7–28` | Testar rota direta/navegador/offline |
| Logout | IMPLEMENTADO | `app-layout.tsx:29–57` | Testar limpeza de cache/filas conforme regra |
| Sessão offline | IMPLEMENTADO | `offline-session.ts:3–20` | Janela fixa 24h requer validação |
| Autorização por obra | IMPLEMENTADO no banco relatado | `tem_acesso_obra`, `pode_solicitar_epi` | Testes de acesso indevido |
| Custos por perfil | IMPLEMENTADO em RPC/RLS relatados | `pode_consultar_custos` | Testes negativos TST/Almoxarife |
| Bootstrap de administrador | PARCIAL/CONTRADITÓRIO | `assumir_admin_inicial` chamada e não encontrada no catálogo atual | Reconciliar migrations x Cloud |
| Configuração hospedada do Auth | NAO_IDENTIFICADO | Não inspecionada em A-01 | Cadastro, confirmação e provedores |

**Risco de UX/perfil:** A-01 relata fallback visual para perfil ALMOXARIFE/ativo quando não há perfil carregado. Esse comportamento não significa que o banco conceda privilégios; ainda assim, é inadequado presumir habilitação operacional sem decisão e validação.

## 11. Perfis, papéis e permissões

Matriz declarada pelo idealizador (Q-01), confrontada com mecanismos relatados (A-01 §9):

| Operação | TST | Almoxarife | SMS | Gestor | Estado do controle técnico |
|---|---|---|---|---|---|
| Criar/corrigir solicitação | Sim | Não | Sim | Não | RPCs e permissões reportadas; teste por papel pendente |
| Atender/concluir retirada | Não | Sim | Não | Não | RPCs de atendimento/biometria reportadas |
| Consultar histórico operacional | Sim | Sim | Sim | Não | Restrições exatas por tela/dado ainda não testadas |
| Visualizar custos | Não | Não | Sim | Somente obras autorizadas | RLS/RPCs relatadas |
| Dashboards financeiros | Não | Não | Sim | Somente obras autorizadas | Verificações no backend relatadas |
| Gerar ficha consolidada | Não | Não | Sim | Não | Emissão via RPC relatada |
| Auditoria/gestão de acesso | Não | Não | Sim | Não | Estruturas relatadas |
| Decidir Vale Desconto | Não | Não | Consulta/gestão | Somente obras autorizadas | RPC relatada |

**Regras transversais:** TST e Almoxarife limitados às obras atribuídas; vínculos Apdata precisam acompanhar Folhas/transferências sem apagar exceções `MANUAL`; Administrativo e recebedor não necessitam conta operacional por padrão.

**Estado de validação:** a presença de RLS em 32 tabelas e de RPCs de controle não prova ausência de fuga por `SECURITY DEFINER`, política de Storage, autenticação de função, função pública ou parâmetros manipulados. Exigir matriz de testes positivos/negativos para cada perfil/obra/endpoint.

## 12. Entidades estruturantes

| Entidade estruturante | Necessária | Implementação relatada | Observação |
|---|---|---|---|
| Usuários/perfis/vínculos de obra | Sim | `profiles`, `usuarios_obras`, `obras` | Políticas e Folhas precisam ser validadas |
| Colaboradores | Sim | `colaboradores` | R.E. único reportado |
| Sessões | Sim | Auth gerenciado e sessão offline local | Operação em contingência limitada |
| Auditoria/eventos | Sim | Tabelas de eventos/selos | Imutabilidade depende de teste |
| Anexos/evidências | Sim | Storage privado e vínculos | Verificar MIME, hashes e permissões |
| Integrações | Sim | Espelhos, RPCs e documentação | Coletores corporativos incompletos |
| Configurações de biometria | Sim | `biometria_config` e correlatas | Motor produtivo pendente |
| Notificações por e-mail | Sim | Função Resend | Estado do provedor e bounce pendentes |
| Convites públicos | Não comprovado | NAO_IDENTIFICADO | Não presumir escopo |
| Planos/assinaturas, multi-tenant | Não exigidos no questionário | NAO_IDENTIFICADO | Sistema interno por obras, não SaaS confirmado |
| Feature flags | Opcional | NAO_IDENTIFICADO | Decidir se útil para separar legado/piloto |

## 13. Fluxos funcionais principais

| Fluxo | Transições/efeitos relatados | Status | Ponto de divergência |
|---|---|---|---|
| Login | Auth → perfil → Dashboard | IMPLEMENTADO | `assumir_admin_inicial` ausente no catálogo |
| Solicitar EPIs | Itens/motivos → `PENDENTE` + itens | IMPLEMENTADO | Fonte corporativa do catálogo |
| Atendimento | `PENDENTE` → `EM_ATENDIMENTO`; retirada `AGUARDANDO_ACEITE` | IMPLEMENTADO | Não homologado ponta a ponta |
| Devolução | `DEVOLVIDA_TST` → correção → `PENDENTE` | IMPLEMENTADO/PARCIAL | Itens recriados, histórico detalhado incompleto |
| Falta de estoque | `AGUARDANDO_ESTOQUE` → `PENDENTE` | IMPLEMENTADO | Estoque manual, sem saldo SIGOB real |
| Entrega digital | Câmera → serviço local → envelope → validação → aceite → `CONCLUIDA` | PARCIAL operacional | Dependência do motor externo e RPCs legadas |
| Recebimento | Um aceite associado à retirada | IMPLEMENTADO | Não há login independente do recebedor |
| Contingência | Entrega física → envio posterior de ficha/itens/data → retirada | IMPLEMENTADO/PARCIAL | Presença de anexo não prova assinatura verdadeira |
| Periodicidade | Consulta de histórico/severidade → classificação | IMPLEMENTADO | Inclui retirada ainda não concluída; reclassifica passado |
| Vale Desconto | Perda → Vale → ciência → custo → decisão | IMPLEMENTADO/PARCIAL | Ciência pode condicionar conclusão |
| Documentos | Auditoria → seleção → emissão → protocolo/QR | IMPLEMENTADO | PDF em navegador, impressão multipágina não validada |
| Gestor | Obra/período → indicadores → decisão de Vale | IMPLEMENTADO | Comparativos por função/obra atuais |
| Transferência | Dados de Folha → RPC de sincronização; preserva `MANUAL` | PARCIAL | Ingestor Apdata não identificado |

**Estados confirmados por constraint conforme A-01 §8:** `PENDENTE`, `AGUARDANDO_ESTOQUE`, `DEVOLVIDA_TST`, `EM_ATENDIMENTO`, `CONCLUIDA`, `CANCELADA`.

## 14. Domínios e entidades funcionais

| Domínio | Entidades relatadas | Estado | Origem |
|---|---|---|---|
| Cadastro de pessoas e obras | `profiles`, `obras`, `usuarios_obras`, `colaboradores` | IMPLEMENTADO | A-01 §12 |
| Solicitações | `solicitacoes_epi`, `solicitacao_epi_itens`, `solicitacao_epi_eventos` | IMPLEMENTADO | A-01 §12 |
| Retiradas e periodicidade | `retiradas`, `retirada_itens`, `retirada_item_controle`, `epi_periodicidades` | IMPLEMENTADO; regra histórica pendente | A-01 §12 |
| Catálogo e custos | `catalogo_epi_sigob`, `retirada_item_custos` | PARCIAL para origem corporativa | A-01 §12 |
| Aceites/auditoria | `aceites_epi`, `aceite_invalidacoes`, `eventos_aceite` | IMPLEMENTADO; legado ativo | A-01 §12 |
| Biometria | `biometria_config`, `biometria_cadastros`, `biometria_verificacoes`, `biometria_vinculos_aceite` | PARCIAL operacional | A-01 §12 |
| Contingência | `contingencia_documentos` | IMPLEMENTADO no código/estrutura | A-01 §12 |
| Documentos | `documentos_epi_emitidos`, `documento_epi_aceites`, `documento_epi_retiradas` | IMPLEMENTADO no código | A-01 §12 |
| Vales Desconto | `vales_desconto`, `vale_desconto_itens`, `vale_desconto_eventos`, `vale_desconto_encaminhamentos` | PARCIAL operacional | A-01 §12 |
| Offline | `preparacoes_offline`, IndexedDB | PARCIAL | A-01 §12 |
| Domínio histórico/legado | `lotes`, `documentos`, `eventos_documento` | PRESENTE em banco; telas ausentes | A-01 §12 |

A tabela acima relaciona as estruturas explicitamente nomeadas pelo relatório; a contagem de **32 tabelas** é atribuída a A-01 e não equivale a inventário SQL completo auditado por esta consolidação.

## 15. Mocks, simulações e valores hardcoded

| Achado | Local relatado | Classificação | Risco | Tratamento proposto |
|---|---|---|---|---|
| Adapter biométrico demonstrativo | `biometria-provider.ts:24–46` | SIMULADO | Identidade fictícia se usado para produção | Segregar demo de produção |
| Antifraude experimental | `biometria-real/index.ts:175–213` | HARDCODED/PILOTO | Prova de vida não certificada | Homologar provedor e critérios |
| URL local padrão `:8765` | `biometria-local.ts:3` | HARDCODED configurável | Dependência da estação | Externalizar/gerenciar configuração |
| Periodicidade inicial | Migration `20260925170000…:364+` | HARDCODED seed | Regra pode não ser aprovada | Validar com SMS |
| Dashboard com zeros/arrays vazios de fallback | `dashboard.tsx:187–239` | HARDCODED estado vazio | Falha pode parecer zero real | Diferenciar erro de ausência de registros |
| Períodos até 2000 | `dashboard.tsx:249–272` | HARDCODED | Recorte temporal artificial | Validar parâmetro |
| Sessão offline por 24 h | `offline-session.ts:4` | HARDCODED | Política não homologada | Decisão sobre segurança offline |
| Limites 500/30/8 | Listagens/documentos | HARDCODED | Visibilidade parcial | Paginação/limites centralizados |
| Compatibilidade de retiradas antigas | `origem-retirada.ts` | LEGADO/SIMULADO | Confusão entre prova e origem antiga | Decidir preservação de leitura |

**Não encontrado conforme A-01:** login falso, dashboard financeiro baseado em pessoas/custos inventados ou formulário central exclusivamente de toast. Não foram examinados registros existentes para classificar sua natureza como reais ou fictícios; permanece `NAO_IDENTIFICADO`.

## 16. Matriz frontend → backend / API / banco

A matriz abaixo identifica **implementações reportadas** e não contratos finais. Onde a operação exata não foi fornecida, registrar `NAO_IDENTIFICADO` em vez de inventar rota.

| Tela/ação | Camada atual reportada | Entidades relacionadas | Situação | Prioridade de validação |
|---|---|---|---|---|
| Login | Auth gerenciado | `profiles` | IMPLEMENTADO; bootstrap divergente | CRÍTICA |
| Carregar perfil e obras | SDK + RPC/RLS | `profiles`, `usuarios_obras` | IMPLEMENTADO | CRÍTICA |
| Criar pedido | RPC `criar_solicitacao_epi` | `solicitacoes_epi`, itens | IMPLEMENTADO | CRÍTICA |
| Corrigir pedido | RPC `atualizar_solicitacao_epi` | Pedido/itens/eventos | IMPLEMENTADO/PARCIAL histórico | ALTA |
| Iniciar atendimento | RPC instalada (nome não detalhado) | Pedido/retirada | IMPLEMENTADO | CRÍTICA |
| Marcar falta/liberação de estoque | RPCs instaladas | Pedido/itens | IMPLEMENTADO; saldo manual | ALTA |
| Devolver/cancelar | RPCs instaladas | Pedido/eventos | IMPLEMENTADO | ALTA |
| Confirmar entrega digital | RPC `registrar_recebimento_epi_biometrico` | Retirada, aceite, biometria | PARCIAL operacional | CRÍTICA |
| Capturar/verificar face | Adapter local + função `biometria-real` | Biometria/verificação | PARCIAL | CRÍTICA |
| Registrar contingência | RPC `registrar_contingencia_epi` + Storage | Pedido/retirada/anexo | IMPLEMENTADO; validação semântica pendente | CRÍTICA |
| Preparação offline | IndexedDB + `preparacoes_offline` | Cache/filas | PARCIAL; legado ativo | CRÍTICA |
| Consultar histórico | SDK/RPC | Retiradas/itens | IMPLEMENTADO; limite 500 | ALTA |
| Dashboard financeiro | RPCs financeiras | Custos, retiradas, obras | IMPLEMENTADO; ingestão e erro pendentes | ALTA |
| Criar/decidir Vale | RPCs + triggers | Vales, itens/eventos | IMPLEMENTADO/PARCIAL | CRÍTICA |
| Enviar PDF Vale | Função `enviar-vale-desconto` + provedor | Vales/encaminhamentos | PARCIAL operacional | ALTA |
| Emitir ficha consolidada | RPC + impressão via navegador | Documentos, aceites, retiradas | IMPLEMENTADO | ALTA |
| Verificar protocolo | RPC técnica pública | Documentos | IMPLEMENTADO; segurança a validar | ALTA |
| Administrar obras e pessoas | SDK/RPC + importação | Obras/colaboradores/perfis | IMPLEMENTADO; atomicidade pendente | ALTA |
| Atualizar vínculo Apdata | RPC receptora | `usuarios_obras` | PARCIAL | CRÍTICA |
| Ingerir catálogo/CA/custos SIGOB | Espelhos no banco | Catálogo/custos | PARCIAL | CRÍTICA |

## 17. Serviços e integrações

| Serviço | Responsabilidade | Status | Evidência A-01 | Lacuna |
|---|---|---|---|---|
| Auth/Storage/Database gerenciados | Autenticar, persistir e armazenar | IMPLEMENTADO | §10–12 | Operação/hardening produtivo |
| RPCs PostgreSQL | Transações e regras do domínio | IMPLEMENTADO | §10–12 | Contratos/testes/legados |
| `biometria-real` | Verificar envelope e tentativa | PARCIAL operacional | §10–11 | Deploy/validação externa |
| Serviço biométrico local | Captura, cadastro e reconhecimento | PARCIAL | `src/lib/biometria-local.ts` | Código e homologação indisponíveis |
| `enviar-vale-desconto` | PDF/Storage/e-mail Resend | PARCIAL operacional | §10–11 | Entrega/bounce e logs |
| Apdata | Vínculos, Folhas, fotos, administrativos | PARCIAL/PENDENTE | §13 | Coletor, agenda, conciliação |
| SIGOB | Catálogo, CA, custos, estoque | PARCIAL/PENDENTE | §13 | Ingestão, saldo, movimentação e reconciliação |
| Offline local | Preparações, fila, sessão | IMPLEMENTADO com risco | `src/lib/offline-*` | Caminhos antigos executáveis |

### 17.1 Integrações corporativas e contratos externos

- **Apdata:** receptor RPC de sincronização de acessos e documentação existem. **Não confirmado:** extração produtiva, agenda, mapeamento de Folhas, histórico de transferências, fotos e administrativo por obra.
- **SIGOB:** espelhos de catálogo/CA e custo por retirada existem. **Não confirmado:** ingestão automática, saldo de estoque, identificação de movimento e conciliação. Falta de estoque permanece manual.
- **Biometria:** adapter HTTP local (`/v1/status`, `/v1/cadastros/{re}`, `/v1/cadastrar`, `/v1/verificar`), função externa e demo. O código do motor local não foi fornecido e a prova de vida é descrita como experimental.
- **E-mail:** uso do provedor Resend com PDF e Storage; resposta aceita da API não prova entrega ao destinatário. Webhooks de entrega e bounce não identificados.

**Princípios recomendados, sujeitos a especificação:** credenciais somente no servidor, idempotência de sincronização/envio, retries controlados, conciliação, logs sem dados sensíveis, contratos versionados, alertas e mecanismos de correção auditável.

### 17.2 Funcionalidades de inteligência artificial

O documento não identifica LLMs, agentes, RAG, MCP, orquestração de prompts ou ferramentas autônomas. O reconhecimento facial envolve tecnologia biométrica, mas **não justifica concluir que exista orquestração de IA**. Qualquer componente especializado desse tipo só deverá ser analisado se a inspeção do código trouxer evidências adicionais.

## 18. Contratos de API identificados e lacunas

Sem OpenAPI atual localizado; esta lista replica contratos **indicados por A-01**, não substitui assinaturas finais nem especifica payloads além dos evidenciados.

| Interface | Operação | Input/retorno conhecido | Status |
|---|---|---|---|
| Auth SDK | Login, cadastro, sessão, logout | Tipos/payload completo não detalhados | IMPLEMENTADO |
| POST RPC | `criar_solicitacao_epi` | Colaborador, itens, observação, token → ID/número/status | IMPLEMENTADO |
| POST RPC | `atualizar_solicitacao_epi` | Pedido, correções; preservar identificador | IMPLEMENTADO |
| POST RPC | Atendimento, devolução, cancelamento, estoque | Assinaturas não totalmente discriminadas | IMPLEMENTADO |
| POST RPC | `registrar_recebimento_epi_biometrico` | Retirada com verificação biométrica exclusiva | IMPLEMENTADO; execução plena pendente |
| POST RPC | `registrar_contingencia_epi` | Colaborador, data, itens, path/hash e token → pedido/retirada | IMPLEMENTADO |
| POST RPC | Emissão/verificação de documento | Privada na emissão; consulta técnica pública | IMPLEMENTADO |
| POST RPC | Dashboard e decisão de Vale | Permissão SMS/Gestor por obra | IMPLEMENTADO |
| POST RPC | Sincronização Apdata | Integrador privilegiado | PARCIAL |
| GET serviço local | `/v1/status`, `/v1/cadastros/{re}` | Status/cadastro; detalhes não auditados | PARCIAL |
| POST serviço local | `/v1/cadastrar`, `/v1/verificar` | Imagem/identificador; resposta do motor não auditada | PARCIAL |
| POST função | `biometria-real` | `{ retirada_id, envelope }` → resultado e validade | PARCIAL operacional |
| POST função | `enviar-vale-desconto` | `{ vale_id, acao: "enviar" | "pdf" }` → status/URL | PARCIAL operacional |
| POST externo | Resend `/emails` | PDF, destinatário e metadados; eventos finais ausentes | PARCIAL operacional |

**Lacunas contratuais:** especificação de autenticação/erros, schema de requests/responses, idempotência, versionamento, limites, códigos HTTP, semântica de permissões, transporte de eventos, retries e operacionalização de integrações externas. Qualquer nova API REST é **PROPOSTA FUTURA** e depende da decisão arquitetural, não devendo ser apresentada como existente.

## 19. Modelo de dados atual e integridade

### 19.1 Estruturas confirmadas pelo relatório

A-01 §12 informa 32 tabelas no Cloud com RLS habilitada, índices/constraints e triggers. O documento lista os grupos da seção 14; não forneceu a DDL integral de todos os campos. **Não é seguro publicar um schema final inventado a partir dos nomes.**

**Restrições reportadas:**

- `aceites_epi.retirada_id`: único.
- `retiradas.solicitacao_id`: índice único parcial.
- `biometria_vinculos_aceite.verificacao_id`: único.
- `biometria_verificacoes(provedor, provider_transaction_id)`: único quando preenchido.
- `solicitacoes_epi.client_token`: único.
- `usuarios_obras(usuario_id, obra_id, origem_acesso)`: único.

**Storage privado:**

| Bucket | Publicação | Restrições relatadas | Verificação pendente |
|---|---|---|---|
| `documentos` | Privado | MIME/tamanho não configurados no bucket | Políticas e limite server-side |
| `aceites` | Privado | MIME/tamanho não configurados no bucket | Políticas e integridade |
| `contingencias` | Privado | PDF/JPEG/PNG, até 10 MiB | Validar assinatura e bytes reais |
| `vales-desconto` | Privado | PDF, até 5 MiB | Expiração de URL e controle de acesso |

### 19.2 Problemas de preservação histórica

- Trigger de proteção da retirada concluída existe, mas **periodicidade e severidade podem recalcular classificações históricas**.
- Custos por retirada são persistidos, mas **alterações posteriores e correções do SIGOB precisam de semântica de versionamento**.
- Comparativos por função/obra atuais podem alterar a leitura de períodos passados.
- Histórico de solicitação devolvida conserva eventos e ID, mas substitui itens sem versionamento detalhado integral.
- O hash de ficha física é informado pelo cliente; validar formato/existência não equivale a recomputar a integridade do arquivo persistido.
- Uma migration duplicada byte a byte e posicionada antes de pré-requisitos foi reportada; o replay em ambiente limpo não foi executado.

**Decisão de modelagem:** preservar snapshot de contexto da entrega (obra, função, CA, periodicidade efetiva, custo conhecido e origem), ou fornecer histórico versionado equivalente. A modelagem final deve ser aprovada antes de mudanças de schema.

## 20. Regras de negócio: declaradas × refletidas × divergentes

| ID | Regra declarada (Q-01) | Evidência reportada (A-01) | Avaliação | Decisão/validação |
|---|---|---|---|---|
| RN-01 | TST e Almoxarife não enxergam custos | `pode_consultar_custos` e separação de dados | IMPLEMENTADO; teste pendente | Matriz de autorização por papel/obra |
| RN-02 | Transferências seguem Folha Apdata, preservando acessos manuais | RPC respeita origens `APDATA`/`MANUAL` | PARCIAL | Ingestão/frequência/conciliação |
| RN-03 | Múltiplos itens geram uma retirada e um aceite | Índices únicos e RPC | IMPLEMENTADO; concorrência não testada | Teste transacional |
| RN-04 | Entrega digital somente após biometria aprovada e exclusiva | RPC atual com vínculo único | PARCIAL por caminhos legados | Desabilitar/encapsular novos aceites legados após aprovação |
| RN-05 | Retiradas concluídas preservam histórico | Trigger existe | PARCIAL no conjunto dos derivados | Definir snapshots/correções |
| RN-06 | CA vem do SIGOB e fica no histórico | CA copiado do espelho | PARCIAL | Validar ingestão e versionamento |
| RN-07 | Custos pertencem às retiradas efetivas, sem alteração retroativa indevida | Custo por item existe | PARCIAL | Definir correção auditável |
| RN-08 | Devolução mantém número e histórico | Mesmo ID e eventos | PARCIAL para versão de itens | Aprovar necessidade de diff de itens |
| RN-09 | Falta de estoque não cancela pedido | Estado específico | IMPLEMENTADO | Testar ciclo completo |
| RN-10 | Offline não conclui retirada digital nem biometria | UI atual bloqueia, mas sincronização antiga existe | PARCIAL/CRÍTICO | Decisão de legado e testes negativos |
| RN-11 | Contingência exige ficha assinada | Upload obrigatório e evidência | PARCIAL de validação semântica | Exigir conferência verificável |
| RN-12 | Vale Desconto não bloqueia entrega | Decisão ocorre depois, mas ciência antecede conclusão | REQUER_DECISAO | Determinar o significado de “não bloquear” |

**Regras adicionais observadas e dependentes de validação:** cálculo da próxima reposição considera retirada não cancelada (inclusive não concluída); janela offline fixa de 24 h; R.E. numérico em importação; 500 registros nos filtros de listas; comparativo histórico usa função/obra atuais. Não converter tais comportamentos automaticamente em requisitos aprovados.

## 21. Responsividade real

**Executado segundo A-01:** acesso público em 1280×1800 e 390×844, com HTTP 200, logo e botão visíveis, sem overflow horizontal ou erros JavaScript registrados no teste. **Não executado:** telas autenticadas, gráficos/dashboards móveis, tabelas extensas, formulário com muitos itens, fluxos de câmera, modais de contingência, impressão multipágina, acessibilidade por teclado e contraste.

**Status geral:** `PARCIAL / NAO_IDENTIFICADO`, nunca “responsivo homologado”. Recomenda-se matriz por dispositivo e jornada crítica após disponibilização de ambiente de homologação seguro.

## 22. Estados de interface e feedback

| Contexto | Evidência | Estado | Risco |
|---|---|---|---|
| Login | `index.tsx:90–170` | Loading/erro identificados | Bootstrap inconsistente |
| Auditoria | `auditoria.index.tsx:152–157` | Erro explícito | Limite de registros |
| Verificação pública | `verificar-documento.$protocolo.tsx:20–39` | Erro explícito | Validar enumeração/limites |
| Solicitações, histórico e cadastros | A-01 §5, §18 | Falha pode parecer vazia | Decisão operacional incorreta |
| Detalhe de retirada | A-01 §5 | Falha pode virar “não encontrada” | Diagnóstico confuso |
| Dashboard | Fallback com zeros/arrays vazios | PARCIAL | Falha técnica interpretada como custo zero |
| Biometria | Captura/validação no piloto | PARCIAL | Feedback legado de assinatura |
| Offline | Indicador e fila locais | IMPLEMENTADO com legado | Pode parecer finalização válida |

**Regra de UX recomendada:** estado vazio ≠ erro de consulta ≠ ausência de permissão ≠ indisponibilidade de integração. Mensagens de recebimento não devem declarar conclusão antes de resposta persistida da transação.

## 23. Inconsistências técnicas encontradas

| ID | Evidência resumida | Gravidade de engenharia | Encaminhamento |
|---|---|---|---|
| T01 | RPCs legadas de assinatura/offline ainda executáveis | Crítica | Decisão e bloqueio de novos aceites inadequados |
| T02 | Serviço biométrico local externo não auditado | Alta | Auditoria técnica e homologação |
| T03 | Coletores Apdata/SIGOB incompletos | Alta | Contratos e conectores corporativos |
| T04 | Reclassificação histórica de periodicidade | Alta | Snapshot/versionamento |
| T05 | “Retirada anterior” inclui movimentação não concluída | Alta | Semântica de negócio |
| T06 | Custos passíveis de alteração posterior | Alta | Integridade financeira |
| T07 | Consulta restrita a 500 registros | Alta | Paginação/busca por servidor |
| T08 | Falha exibida como estado vazio | Alta | Tratamento de erros |
| T09 | Módulos frontend muito grandes | Média | Extração incremental após testes |
| T10 | Suíte automatizada não encontrada | Alta | Plano de QA |
| T11 | Migration de correção duplicada/desordenada | Média | Replay em ambiente descartável |
| T12 | `assumir_admin_inicial` não consta no catálogo atual | Média | Reconciliar contrato e implantação |
| T13 | Importação rejeita R.E. não numérico | Média | Confirmar formato corporativo |
| T14 | Importação multicall sem atomicidade demonstrada | Média | Transação/resultado parcial auditável |
| T15 | Aceite do Resend tratado como envio, sem evento de entrega | Média | Estados e webhooks de e-mail |
| T16 | Gravações de resultado de e-mail sem checagem integral | Alta | Erro/idempotência de encaminhamento |
| T17 | Comparação por função/obra atual | Média | Recorte temporal |
| T18 | Hash do cliente sem prova de recálculo no servidor | Média | Integridade da ficha física |
| T19 | Fontes/cores e textos biométricos divergentes | Média | Ajustes de UX após aprovação |
| T20 | Código possivelmente sem consumidores | Baixa | Confirmar alcance antes de remover |

Esses itens consolidam os achados A01–A20 de A-01 §18. A gravidade é **funcional/técnica** e **não equivale à classificação de uma vulnerabilidade confirmada**.

## 24. Segurança, privacidade e autorização

**Mecanismos presentes relatados:** RLS em 32 tabelas, funções de autorização por obra/perfil, buckets privados, URLs assinadas, eventos e selos SHA-256/HMAC, triggers de imutabilidade, autenticação gerenciada. **Suficiência de segurança não demonstrada:** a análise disponível da plataforma era incompleta e datada de 28/09/2026; não foi efetuada auditoria profunda atual.

### Verificações obrigatórias antes da homologação

1. Inventariar políticas RLS e efetivos `GRANT`/`REVOKE` de todas as tabelas, views e funções expostas.
2. Revisar funções privilegiadas, contexto de execução, validações de usuário/obra e chamadas diretas sem permissão.
3. Testar TST e Almoxarife contra custo e indicadores por leitura direta, RPC e armazenamento.
4. Testar Gestor de uma obra tentando acessar outra; igualmente testar TST/Almoxarife transferidos e exceções manuais.
5. Impedir novos aceites por rotinas antigas sem autorização de contingência e sem exigência biométrica vigente.
6. Auditar logs, URLs temporárias, PDFs, hashes, fotos, templates, metadados e retenção, sem expor dados sensíveis.
7. Validar upload e acesso a buckets por MIME, tamanho, extensão, conteúdo, vínculo de entidade e direito de acesso.
8. Revisar proteção contra tentativa repetida de biometria, spoofing, fotografia impressa e prova de vida.
9. Verificar configurações de autenticação, convite/cadastro, revogação, sessão e bootstrap de administrador.
10. Definir política de LGPD: finalidade, base legal aplicável, minimização, tempo de retenção, descarte, direitos, operadores e incidentes, com Jurídico/Privacidade.

**Conclusão de segurança:** `NAO_IDENTIFICADO` para conformidade e prontidão. RLS habilitada isoladamente não equivale a avaliação de segurança aprovada.

### 24.1 Presença pública e indexação

O produto é interno, porém existe a rota pública `/verificar-documento/$protocolo`, além da página de login. Verificar `robots.txt`, `noindex` nas rotas privadas, resistência à enumeração de protocolos e ausência de dados pessoais na resposta técnica. **Não há evidência de necessidade de SEO, aquisição de leads ou campanhas**; uma estratégia de marketing não faz parte do escopo atual.

### 24.2 Animações e experiência dinâmica

Não há elementos suficientes para exigir trabalho especializado de motion. A prioridade é clareza de feedback em câmera, entrega, offline, erro, upload e transações. Validar acessibilidade, movimento reduzido e desempenho somente conforme componentes efetivamente existentes.

## 25. CI/CD, deploy e operação

| Elemento | Situação relatada | Próximo controle necessário |
|---|---|---|
| Build | `build OK` após mudanças declaradas | Rodar novamente no commit exportado e testar fluxos |
| Lint/format | Scripts presentes | Integrar quality gate após definir CI |
| Testes | Suite não identificada | Criar ambiente de testes e casos transacionais |
| Pipeline CI/CD | Não encontrado | Definir após arquitetura de deploy |
| Docker/Compose | Não encontrado | Condicional à escolha de execução própria |
| Healthchecks | Serviço biométrico possui status local | Criar mapa de dependências e disponibilidade |
| Logs | Parcial | Incluir correlação e proteção de dados |
| Observabilidade | Parcial | Métricas, alertas e processos de incidente |
| Backups e restauração | Não comprovados | Ensaio de restauração de banco/Storage |
| Deploy das duas funções | Não revalidado | Conferir versão/ambiente/segredos sem expor valores |
| PWA/offline | Existe, condicionado à origem/ambiente | Testar pós-exportação |

Nenhuma operação de migração/desligamento/merge/deploy está autorizada por este documento.

## 26. Estratégia de testes recomendada

### 26.1 Unitários e regras

- Cálculo de periodicidade por EPI, severidade e data da última **retirada concluída**, conforme decisão de negócio.
- Alteração de severidade sem sobrescrever interpretação histórica, se aprovada imutabilidade.
- Estados e transições de pedido/devolução/estoque/cancelamento.
- Construção dos snapshots de CA, custo, obra, função e periodicidade.
- Serialização e validação de envelopes biométricos; rejeição de dados incompletos/expirados.
- Idempotência de tokens, fluxos de Vale e registros de envio.

### 26.2 Integração e banco

- Concorrência: duas tentativas de criar retirada para a mesma solicitação.
- Concorrência: dois aceites para uma retirada; reutilização da mesma verificação biométrica.
- Rejeição de biometria inexistente, vencida, reprovada, de outra pessoa ou de outra retirada.
- Rejeição de conclusão offline e de invocação de RPC legada inadequada.
- Impossibilidade de edição indevida de retirada/aceite/documento concluídos.
- Correção/estorno de custo preservando trilha, segundo política aprovada.
- Acesso indevido entre obras, funções, políticas RLS, RPCs privilegiadas e Storage.
- Replay das 31 migrations em ambiente descartável e equivalência de schema.
- Simulação de falha de importação intermediária, reprocessamento e integridade de dados.
- Falha do envio de e-mail e repetição segura após resposta parcial.

### 26.3 E2E e aceitação

- Login dos quatro perfis e tentativa de acesso a telas/recursos não autorizados.
- Pedido com múltiplos itens → atendimento → biometria → aceite único → ficha.
- Devolução ao TST → correção → reenvio com mesmo número.
- Falta de estoque → liberação sem cancelamento.
- Contingência física → upload de documento → registro posterior sem biometria digital fictícia.
- Perda → Vale → decisão do Gestor sem bloquear indevidamente a proteção do trabalhador.
- Transferência de obra e exceção de acesso manual.
- Filtro/paginação com mais de 500 registros sem omissões.
- Jornada móvel de câmera, tabelas, documentos e impressão.
- Apdata/SIGOB indisponíveis: erro transparente, retry e conciliação.

**Dados de teste:** sintéticos, em ambiente isolado, sem operar sobre colaboradores reais, fotografias ou material biométrico de produção.

## 27. Critérios de aceite propostos para evolução

Critérios abaixo são **candidatos** para aprovação técnica e de negócio, não especificações finais:

| ID | Critério proposto | Evidência de aceite |
|---|---|---|
| CA-01 | Perfis e obras só acessam recursos autorizados | Matriz positiva/negativa de RLS, RPC e Storage |
| CA-02 | Uma solicitação gera no máximo uma retirada e um aceite válido | Testes transacionais concorrentes |
| CA-03 | Entrega digital recusa biometria ausente/inválida/reutilizada | Testes do fluxo e funções legadas |
| CA-04 | Contingência só encerra após evidência exigida e conferência | Caso de teste + auditoria |
| CA-05 | Histórico não muda indevidamente quando regras/custos são atualizados | Teste de snapshot/versionamento conforme decisão |
| CA-06 | SIGOB e Apdata alimentam dados e conciliam falhas sem duplicidade | Testes de integração e reprocessamento |
| CA-07 | Vale gera documento íntegro, decisão e evento de envio com estados corretos | PDF/registro/e-mail em sandbox |
| CA-08 | Consultas retornam registros além de 500 com paginação | Teste de carga/paginação |
| CA-09 | Tela distingue erro, sem dados, sem acesso e integração indisponível | E2E e testes de componentes |
| CA-10 | Ambiente pode ser restaurado sem perda de evidências/relacionamentos | Ensaio documentado de restauração |
| CA-11 | LGPD, segurança e operação são validadas pelos responsáveis | Aprovações e evidências formais |

## 28. Pendências e riscos

| Código | Risco / pendência | Severidade | Evidência | Dono sugerido | Estado |
|---|---|---|---|---|---|
| R01 | Aceite digital burlável por caminhos legados | CRÍTICA | A-01 A01 e RN-04/RN-10 | Produto + Backend/Banco | REQUER_DECISAO |
| R02 | Provedor biométrico definitivo não homologado | ALTA | A-01 A02 | TI + SMS + Privacidade | PENDENTE |
| R03 | Apdata/SIGOB sem ingestão produtiva demonstrada | ALTA | A-01 A03 | Integrações corporativas | PENDENTE |
| R04 | Histórico de periodicidade e custo alterável indiretamente | ALTA | A-01 A04–A06 | Produto + Banco | REQUER_DECISAO |
| R05 | Vale condicionado à ciência prévia, apesar de regra de não bloqueio | ALTA | A-01 A-01 §8 e Q-01 | SMS + Gestão + Jurídico | REQUER_DECISAO |
| R06 | Dados antigos invisíveis devido a limites de listagem | ALTA | A-01 A07 | Frontend + Dados | PENDENTE |
| R07 | Falhas confundidas com zero/vazio | ALTA | A-01 A08 | Frontend | PENDENTE |
| R08 | Ausência de testes automatizados | ALTA | A-01 A10 | QA + Engenharia | PENDENTE |
| R09 | Configuração de segurança atual não validada | CRÍTICA para liberação | A-01 §14 | Segurança/Privacidade | PENDENTE |
| R10 | Migração das RPCs/Storage/Auth pode quebrar semântica | ALTA | A-01 §16 | Arquitetura | REQUER_DECISAO |
| R11 | Banco pode não ser recriado integralmente pelas migrations | ALTA | A-01 A11 | Banco/Infra | PENDENTE |
| R12 | Anexos/hashes e e-mail sem confirmação end-to-end | MÉDIA/ALTA | A-01 A15, A16, A18 | Backend/Integrações | PENDENTE |
| R13 | Mudanças de dependência na auditoria não revisadas | ALTA | A-01 §1 | Engenharia/Release | PENDENTE |
| R14 | Comparativos históricos por função/obra atual | MÉDIA | A-01 A17 | Produto/RH | REQUER_DECISAO |

## 29. Prontidão para backend real e produção

| Camada | Maturidade reportada | Conclusão |
|---|---|---|
| Frontend | Nível 4 | Conjunto funcional reaproveitável; UX e testes pendentes |
| Backend | Nível 4 | Existe SQL/RPC/Funções; não iniciar reescrita automática |
| APIs | Nível 4 | Contratos executáveis; faltam especificação e testes |
| Banco | Nível 4 | Estruturas e regras; replay/imutabilidade não homologados |
| Autenticação | Nível 4 | Real no código; fluxos hospedados pendentes |
| Segurança | NAO_IDENTIFICADO | Sem auditoria atual suficiente |
| Integrações | Parcial | Apdata/SIGOB/biometria/e-mail sem validação ponta a ponta |
| Qualidade | AUSENTE suíte | Gate de entrega ainda não demonstrado |
| Infraestrutura | Gerenciada, com lacunas | Portabilidade, backup e restauração pendentes |
| Produção | NAO_IDENTIFICADO | Não autorizar disponibilização corporativa plena |

**Conclusão:** o sistema está **apto para evolução dirigida e planejamento técnico**; **não está comprovadamente pronto para operação corporativa plena**. Um novo backend próprio pode ser adotado, mas exige decisão de arquitetura, compatibilização do existente e migração controlada — não reconstrução por presunção de ausência.

## 30. Plano de evolução sugerido

| Etapa | Objetivo | Entregáveis neutros para o projeto | Condição de avanço |
|---|---|---|---|
| 0 — Congelamento diagnóstico | Validar evidências e mudanças do Lovable | Exportação, inventário verificável, diff e referências de versões | Código/Cloud comparados |
| 1 — Decisões críticas de negócio | Resolver legado biométrico, ciência do Vale, periodicidade, custo e comparativos | Log de decisões aprovado | Responsáveis assinam decisões |
| 2 — Segurança e testes de base | Prevenir regressão de regras persistentes | Testes SQL/RPC/perfil/obra, política de segredos, matriz de risco | Casos críticos passam |
| 3 — Arquitetura e contratos | Escolher Cloud/evolução/migração e delimitar fronteiras | Diagramas, mapa de serviços, contratos, modelo de dados versionado | Arquitetura aprovada |
| 4 — Robustez funcional | Paginação, erros explícitos, atomicidade, coerência histórica | Ajustes isolados com testes | Homologação de fluxos |
| 5 — Integrações | Apdata, SIGOB, biometria definitiva, e-mail | Conectores, fila/retry, conciliação, logs | Teste integrado em sandbox/HML |
| 6 — Operação | Containers ou runtime escolhido, CI, backups, observabilidade | Deploy HML, restore test, runbooks e alertas | Checklist de segurança/qualidade |
| 7 — Homologação e produção | Validar ponta a ponta com SMS/Almoxarifado/TI | Evidências, manuais, plano de rollback e aprovação | Autorização formal |

**Dependência crítica:** a decisão sobre biometria e preservação de histórico deve anteceder alterações irreversíveis de dados. O desenvolvimento pode avançar em componentes de baixo risco paralelamente, com guardrails e testes.

### 30.1 Matriz achado → evidência → impacto → área de destino

| Achado | Referência | Impacto | Destino técnico/documental |
|---|---|---|---|
| RPCs legadas de aceite | A-01 A01 | Risco de burlar biometria | Regras de negócio, banco, segurança, testes |
| Biometria local incompleta | A-01 A02 | Dependência de motor não homologado | Integrações, arquitetura, segurança, operação |
| Apdata/SIGOB parciais | A-01 A03 | Dados corporativos inconsistentes | Integrações, APIs, dados, observabilidade |
| Histórico recalculado | A-01 A04–A06 | Custos e classificação mutáveis | Especificação funcional, banco e testes |
| Limite 500 e erros mascarados | A-01 A07–A08 | Omissão de dado/decisão errada | Frontend, consultas, testes |
| Ausência de testes | A-01 A10 | Regressões não detectadas | Estratégia de qualidade e CI |
| Migrations e bootstrap divergentes | A-01 A11–A12 | Setup não reproduzível | Banco, backend, infraestrutura |
| Importação parcial | A-01 A13–A14 | Dados incompletos | Integrações, produto e persistência |
| Transporte de e-mail e integridade | A-01 A15–A16, A18 | Comprovação documental insuficiente | Backend, storage, segurança, observabilidade |
| Comparativo por função atual | A-01 A17 | Indicador histórico instável | Produto, dados e métricas |
| UX e código residual | A-01 A19–A20 | Usabilidade/manutenção | Frontend, design e documentação |

## 31. Encaminhamentos para documentação de projeto

Os próximos artefatos devem usar **nomes e descrições próprios da MCM**, por exemplo:

| Artefato neutro | Objetivo | Entradas mínimas | Status |
|---|---|---|---|
| `docs/contexto-negocio.md` | Problema, públicos, objetivos e restrições | Q-01 e decisões | PENDENTE |
| `docs/visao-produto.md` | Escopo, fronteiras, resultados e entregas | Q-01/A-01 | PENDENTE |
| `docs/descoberta-tecnica.md` | Hipóteses, riscos e viabilidade | A-01 + código | PENDENTE |
| `docs/requisitos.md` | Requisitos funcionais e não funcionais rastreáveis | Q-01 + decisões | PENDENTE |
| `docs/especificacao-funcional.md` | Jornadas, estados, exceções e aceites | Q-01 + A-01 | PENDENTE |
| `docs/design-system.md` | Tokens/componentes/padrões de interface | Código/prints | PENDENTE |
| `docs/arquitetura.md` | Fronteiras de serviço e decisão Cloud/migração | Código/Cloud e decisões | PENDENTE |
| `docs/backend.md` | Domínios, autorização e processamento | Contratos/DB/arquitetura | PENDENTE |
| `docs/frontend.md` | Mapa de rotas, componentes e estados | Código/UX | PENDENTE |
| `docs/apis.md` | Contratos RPC/HTTP e versionamento | Assinaturas verificadas | PENDENTE |
| `docs/banco-de-dados.md` | DDL real, constraints, histórico, migrations | Export SQL e Cloud | PENDENTE |
| `docs/integracoes.md` | Apdata, SIGOB, biometria, e-mail | Contratos e owners | PENDENTE prioritário |
| `docs/infraestrutura.md` | Deploy, secrets, restore, ambientes | Decisão de arquitetura | PENDENTE |
| `docs/seguranca-privacidade.md` | RBAC/RLS, LGPD, incidentes, retenção | Política + teste | PENDENTE prioritário |
| `docs/qualidade-testes.md` | Plano de teste e evidências | Requisitos/contratos | PENDENTE prioritário |
| `docs/ci-cd.md` | Fluxo de build, release e rollback | Infra/testes | PENDENTE |
| `docs/observabilidade.md` | Logs, alertas, métricas e incidentes | Serviços/integrações | PENDENTE |
| `docs/metricas-operacionais.md` | KPIs com origem e recorte temporal | Regras/custos | PENDENTE |
| `docs/decisions/decision-log.md` | Decisões aprovadas, alternativas e impacto | Itens D01–D10 | PENDENTE prioritário |

Os documentos de arquitetura e implementação devem **refletir o código verificado e decisões aprovadas**, e não supostos padrões aplicados automaticamente sobre um sistema existente.

## 32. Ordem recomendada de documentação e validação

1. Confirmar repositório e Cloud; registrar diffs feitos durante a auditoria.
2. Validar com o idealizador/SMS as divergências **aceite legado, ciência do Vale, “retirada anterior”, histórico de custo e periodicidade**.
3. Consolidar requisitos e especificação funcional, distinguindo o esperado do existente.
4. Examinar RLS/RPCs, fluxos biométricos e LGPD antes de permitir qualquer entrega real.
5. Decidir arquitetura de evolução, banco, Auth/Storage e contrato das APIs.
6. Especificar cedo as integrações Apdata/SIGOB/biometria/e-mail, pois alteram domínios e dados.
7. Consolidar frontend/design system para correções pontuais, sem reescrever rotas desnecessariamente.
8. Implementar em pequenas fatias com testes, CI, observabilidade, documentação e homologação.

## 33. Resumo executivo final

**Situação:** o sistema contém front e backend gerenciado reais, não um mock simples. A-01 aponta 13 telas, 32 tabelas com RLS, 31 migrations, quatro buckets privados, duas funções e regras de domínio no PostgreSQL. A estimativa é **Nível 4 — integração parcial**, condicionada a conferência independente.

**Pontos fortes:** fluxos de solicitação/entrega, autorização no banco, relações de retirada/aceite, versões de evidência, documentos e estrutura de custos/Vales. Há suporte parcial a contingência e offline.

**Principais lacunas:** Apdata/SIGOB ainda sem coletores operacionais comprovados; biometria externa piloto; RPCs antigas incompatíveis com regra atual; preservação temporal de controles/custos; limitações de consulta; testes, segurança atual e restauração sem homologação.

**Maior bloqueio funcional:** novos aceites potencialmente executáveis por caminhos antigos sem o mesmo conjunto de invariantes exigidas da entrega biométrica vigente. **Maior bloqueio arquitetural:** escolher evolução incremental versus migração sem perder transações, permissões e evidências já persistidas.

**Recomendação:** preservar a base, auditar o export real, corrigir riscos por prioridade e construir somente o que falta, sem desmontar regras operacionais confirmadas. Nenhuma alteração funcional ou de arquitetura se considera aprovada por este diagnóstico.

## 34. Modelos de instrução para auditorias e verificações complementares

> Estes textos são orientações de trabalho próprias do projeto, sem autorização automática de execução ou alterações.

### 34.1 Validação de código exportado

“Analise somente leitura o repositório exportado e confronte as evidências deste diagnóstico com arquivos, imports, commits e versões. Corrija a classificação de cada achado apenas quando encontrar evidência explícita. Não altere código e não acesse registros pessoais.”

### 34.2 Inventário das RPCs e políticas

“Em ambiente de homologação, leia metadados das funções PostgreSQL, políticas RLS, grants e dependências por tabela. Produza mapa de permissões por perfil/obra, incluindo funções privilegiadas. Não execute mutações nem divulgue dados reais.”

### 34.3 Fluxo de biometria e legado

“Mapeie todas as entradas possíveis de conclusão de retirada/aceite, incluindo funções antigas e offline. Identifique paths que não aplicam a verificação biométrica atual, sem invocá-los em dados reais. Entregue matriz de risco e testes propostos.”

### 34.4 Preservação histórica e indicadores

“Compare regras de periodicidade, severidade, custo, função e vínculo de obra com snapshots históricos. Descreva quando uma edição atual altera leitura de dados passados. Não altere migrations ou eventos.”

### 34.5 Conferência da matriz frontend → serviços → banco

“Para cada ação em tela, identifique chamada de SDK/RPC/função, payload, resposta, permissão e entidades persistidas. Separe chamadas confirmadas de contratos inferidos; não invente endpoints REST.”

### 34.6 Auditoria de prontidão de exportação

“Verifique dependências do runtime TanStack Start, serviços Cloud, Deno, Storage, RLS, Auth e PWA. Liste riscos de migração, equivalências exigidas, estratégia de rollback e testes de restauração, sem efetuar migração.”

### 34.7 Análise de integração corporativa

“Documente os contratos existentes de Apdata e SIGOB, dados recebidos, origem, chave de idempotência, frequência, erros, conciliação e lacunas. Não acesse ou transmita registros corporativos reais.”

### 34.8 Análise visual e acessibilidade

“Em ambiente de testes, audite telas autenticadas com usuários sintéticos e dados fictícios. Analise responsividade, teclado, contraste, foco, câmera e impressão; não conclua entregas reais.”

### 34.9 Detecção de recursos inteligentes

“Revise se há recursos de agentes, modelos generativos, fluxos autônomos, RAG ou integrações equivalentes. Separe-os do reconhecimento facial determinístico; relate apenas evidências.”

---

# Checklist final de qualidade e validade

| Critério | Resultado nesta versão |
|---|---|
| Questionário do idealizador separado do relato técnico | SIM |
| Implementação distinta de homologação operacional | SIM |
| Estado atual de telas, RPCs, banco e integrações descrito | SIM, conforme A-01 |
| Evidências com caminhos de arquivo e referências do relatório | SIM, onde disponíveis |
| Inventário independente do código-fonte | PENDENTE |
| Inventário integral de DDL/policies/grants | PENDENTE |
| Regras biométricas e históricas validadas pelo negócio | PENDENTE |
| Decisões arquiteturais aprovadas | PENDENTE |
| Testes automatizados e segurança atuais demonstrados | PENDENTE |
| Alterações de compilação/dependências revisadas | PENDENTE |
| Integração produtiva Apdata/SIGOB/biometria/e-mail comprovada | PENDENTE |
| Prontidão operacional e liberação produtiva | NÃO COMPROVADA |

**Situação do documento:** minuta técnica rastreável para revisão. Solicitar validação do SMS/idealizador para regras de negócio, de TI/engenharia para ambiente/código, de segurança/privacidade para biometria e de responsáveis corporativos para Apdata/SIGOB. A confirmação dessas evidências poderá alterar as classificações desta versão.

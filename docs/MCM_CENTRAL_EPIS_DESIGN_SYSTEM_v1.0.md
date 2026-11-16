# CENTRAL DE EPIs MCM — DESIGN SYSTEM E PADRÕES DE EXPERIÊNCIA

> **Código documental:** MCM-DS-001  
> **Versão:** 1.0 · **Data:** 12/11/2026 · **Estado:** EM REVISÃO  
> **Produto:** Central de EPIs da MCM · **Origem:** aplicação existente no Lovable  
> **Finalidade:** contrato visual e experiencial para revisão e correções da interface no Lovable, antes da exportação ao repositório da MCM  
> **Aprovação funcional, de marca e de acessibilidade:** PENDENTE; o documento não autoriza alterações de regras, dados, integrações ou infraestrutura.

## Sumário

1. Fontes e qualidade das evidências
2. Quando usar e limites de responsabilidade
3. Entradas e contexto de projeto
4. Saídas exigidas
5. Design System Blueprint
6. Princípios de experiência
7. Identidade MCM e direção visual
8. Tokens de marca, superfícies, navegação e semântica
9. Tipografia
10. Espaçamento, grids, densidade e medidas
11. Layouts do produto
12. Marca e assinatura visual
13. Padrões de tela e jornada
14. Componentes e variantes
15. Padrões de operações, listagens e formulários
16. DataTable e experiência responsiva
17. Estados de interface
18. Feedback, mensagens e confirmação
19. Erros e recuperação
20. Permissões visuais por papel e obra
21. Adaptações opcionais e integrações
22. Indicadores, gráficos e dados financeiros
23. Documentos, impressão e evidências
24. Acessibilidade e internacionalização
25. Modo escuro, PWA e conectividade
26. Motion e interfaces inteligentes
27. Matriz tela → layout → componente → estado → dispositivo
28. Correções de consistência visual a executar no Lovable
29. Instruções e prompt operacional para Lovable
30. Handoff para engenharia de frontend
31. Governança e decisões em aberto
32. Critérios de aceite e avaliação de maturidade
33. Checklist de revisão e próximos passos

## 1. Fontes e qualidade das evidências

| ID | Fonte | Papel | Grau de confiança |
|---|---|---|---|
| Q-01 | Questionário do idealizador | Necessidades e perfis declarados | Alta como declaração de intenção; não prova de implementação |
| A-01 | Auditoria do Lovable de 12/11/2026 | Rotas, componentes, stack, visuais e lacunas relatadas | Média/alta como relato; sem auditoria independente do código |
| D-01 | Diagnóstico técnico MCM v1.0 | Análise do estado atual e riscos | Síntese documental em revisão |
| C-01 | Fato/Contexto, Brief e Discovery v1.0 | Objetivos, uso, riscos, decisões | Em revisão |
| R-01 | Requisitos do Sistema v1.0 | Requisitos numerados e restrições | Rascunho, não aprovado |
| F-01 | Especificação Funcional v1.0 | Fluxos, estados, papéis e lotes de UI | Rascunho, não aprovado |

**Regra de leitura:** `RELATADO` descreve o que a auditoria afirma ter encontrado; `DEFINIDO_PARA_REVISAO` significa padrão proposto neste documento; `NAO_IDENTIFICADO` não equivale a inexistência; `REQUER_DECISAO` impede fixar uma escolha como oficial. Nenhum token visual novo foi conferido diretamente em `src/styles.css` nesta etapa.

## 2. Quando usar e limites de responsabilidade

Este documento orienta a revisão visual de uma aplicação **já existente**, não a geração de outro sistema. Priorizar padronização dos componentes presentes, melhoria do mobile, mensagens de erro claras e acessibilidade dos fluxos críticos de solicitação, atendimento, biometria e documentos.

**Dentro do escopo:** identidade e tokens, tipografia, cores semânticas, layout horizontal atual, navegação, formulários, tabelas, cards, estados, feedback, responsividade, impressão, acessibilidade e instruções para correções no Lovable.

**Fora do escopo desta etapa:** alterações em PostgreSQL/RLS/migrations/RPCs, Auth, Edge Functions, APIs Apdata/SIGOB, engine biométrico, cálculo histórico e financeiro, regras de Vale Desconto, decisões de hospedagem/CI/CD e implantação. Demandas desses tipos devem ser destacadas como `BLOQUEADO_POR_DEPENDENCIA` e encaminhadas à engenharia.

O modelo genérico de sidebar colapsável **não deve ser imposto automaticamente**: A-01 relata que a Central usa atualmente **cabeçalho horizontal** em `src/components/app-layout.tsx`. A adoção de sidebar seria um redesign estrutural e exige aprovação específica.

## 3. Entradas e contexto de projeto

```yaml
project:
  name: "Central de EPIs MCM"
  type: "sistema corporativo interno"
  current_stage: "aplicacao Lovable com backend gerenciado parcialmente integrado"
  implementation_phase: "padronizacao visual anterior a exportacao"
  owner: "NAO_IDENTIFICADO"
  visual_approver: "REQUER_DECISAO"
branding:
  identity_present_in_app: true
  asset_reported: "src/components/marca-mcm.tsx"
  official_logo_file: "NAO_IDENTIFICADO; confirmar arquivo e direitos de uso"
  official_hex_palette: "NAO_IDENTIFICADO; extrair de src/styles.css e validar com MCM"
  typography_declared_in_app: "Barlow"
  typography_loaded_and_validated: false
users:
  operational: ["TST", "Almoxarife"]
  administrative: ["SMS"]
  managerial: ["Gestor de Obra"]
  receiving_worker_login_required: false
screens_reported: 13
current_navigation: "header horizontal"
visual_review_evidence: "login desktop/mobile; outras telas NAO_TESTADAS_VISUALMENTE"
optional_modes:
  pwa_assets_reported: true
  dark_tokens_reported: true
  white_label_needed: false
  multi_tenant_needed: false
  ai_assistant_required: false
```

## 4. Saídas exigidas

São entregas desta especificação: blueprint, diretrizes e tokens, catálogo de componentes, padrões por tipo de tela, matriz visual com **13 rotas**, responsabilidades por dispositivo, mensagens, estados de biometria/integração, limites de permissão, backlog de ajustes visuais, critérios de aceite e instruções executáveis no Lovable. A implementação e homologação visual ainda **não foram executadas**.

## 5. Design System Blueprint

```yaml
design_system_blueprint:
  project_name: "Central de EPIs MCM"
  execution_mode: "evolucao da aplicacao existente no Lovable"
  current_visual_maturity: "nivel_2_a_3_estimado; nao_validado"
  target_visual_maturity: "nivel_4_apos_validacao_em_telas_criticas"
  identity_status: "marca MCM presente; palette e font loading nao verificados"
  brand_tokens:
    primary: "usar token real vigente em src/styles.css; valor hex pendente"
    secondary: "usar token real vigente; valor pendente"
    accent: "usar token real vigente; valor pendente"
  typography:
    app_font: "Barlow, declarada no codigo; confirmar carregamento antes de fixar"
    fallback: "system-ui, sans-serif"
  navigation: "AppLayout com cabecalho horizontal; nao criar sidebar sem aprovacao"
  component_foundation: "shadcn/Radix relatados, 46 arquivos em components/ui/"
  major_layouts: ["AuthLayout", "AppLayout horizontal", "Dashboard", "Documento A4", "PublicVerification"]
  semantic_states: ["loading", "skeleton", "empty", "error", "success", "disabled", "pending", "offline", "forbidden", "not_found"]
  responsive:
    desktop: "tabelas completas sem excesso de largura"
    tablet: "priorizar colunas relevantes e menus compactos"
    mobile: "listas em cards, filtros em sheet/drawer, formularios sem overflow"
  accessibility: ["foco visivel", "contraste", "teclado", "labels", "feedback nao so por cor", "toque adequado"]
  theme: "light/dark relatados; testar antes de considerar homologados"
  visual_mocks_policy: "nao substituir persistencia real por mock; demo biometria sempre identificada"
  external_integrations_ui: ["Apdata", "SIGOB", "Biometria", "E-mail de Vales"]
  motion: "minimo funcional; sem escopo de animacao avancada comprovado"
  ai_interfaces: "nao aplicavel sem requisito novo"
  decisions_required:
    - "validar logo, cores oficiais e variante de Barlow"
    - "aprovar permanencia do header horizontal ou redesign"
    - "aprovar politica de dark mode na versao inicial"
    - "aprovar mensagens em fluxos biometricos e offline"
```

## 6. Princípios de experiência

1. **Segurança perceptível:** distinguir `identidade verificada`, `processando`, `falha na validação` e `retirada concluída`, sem representar sucesso antes da persistência confirmada.
2. **Clareza operacional:** TST entende o estado da solicitação; Almoxarife entende o próximo passo; SMS enxerga auditoria; Gestor vê apenas informação gerencial autorizada.
3. **Confiabilidade de dados:** zero real, ausência de dados, erro de conexão e falta de permissão não podem apresentar o mesmo estado.
4. **Rastreabilidade visível:** número da solicitação, identificação da retirada e protocolos mantêm padrões consistentes; não exibir detalhes sensíveis na rota pública.
5. **Mobile com contexto de obra:** ações, campos, documentos e câmera acessíveis em telas pequenas e condições de conectividade instável.
6. **Eficiência:** primeiro o conteúdo e a ação, depois decoração. Não introduzir microanimações que atrasem operação.
7. **Preservação da base atual:** ajustar os componentes existentes antes de duplicar telas e fluxos.

## 7. Identidade MCM e direção visual

**RELATADO:** a aplicação possui branding MCM, `marca-mcm.tsx`, `src/styles.css` e modos claro/escuro. A fonte `Barlow` está declarada, mas não foi confirmado carregamento efetivo. **NAO_IDENTIFICADO:** códigos hex oficiais, peso/tamanho de cada token, asset final de logo e identidade tipográfica aprovada pela MCM. **Proibido:** reutilizar como oficiais cores ou fontes de outros produtos internos sem evidência.

### Direção visual proposta

- Estética corporativa, limpa, técnica e legível, com forte contraste nas ações e nos status.
- Superfícies discretas e hierarquia informacional estável entre telas; evitar excesso de gradientes ou sombras.
- Logo e nome da Central sempre na identidade MCM; preservação dos assets presentes no Lovable.
- Informações de segurança/recebimento destacadas pelo contexto e por texto, não por cores isoladas.
- Dados financeiros visíveis **somente** para perfis autorizados e por obra, conforme backend.
- Fonte: priorizar a Barlow já declarada, **sob condição** de comprovar fonte/asset carregado e aprovação da MCM; fallback `system-ui, sans-serif` sem mudança silenciosa de marca.

### Critérios de confirmação de identidade

| Item | Estado | Validação necessária |
|---|---|---|
| Logo da aplicação | RELATADO | Verificar arquivo e dimensões; PNG/SVG; contraste claro/escuro |
| Cor primária/secundária | NAO_IDENTIFICADO | Extrair valores computados de `styles.css` e homologar com MCM |
| Barlow | PARCIAL | Confirmar fonte carregada, pesos existentes, fallback e impressão |
| Favicon e PWA | RELATADO | Conferir `public/favicon.png`, `manifest.webmanifest` e contextos de tema |
| Grade e espaçamento | NAO_VALIDADO | Testar 13 telas e estados reais |

## 8. Tokens de marca, superfícies, navegação e semântica

Os nomes de tokens abaixo constituem o **contrato** de design. Seus valores de marca devem ser **herdados dos valores efetivamente existentes**, após captura, não inventados como identidade corporativa. O código apresentado é ilustrativo de mapeamento e não autoriza substituição em lote dos valores atuais.

```css
/* Contrato de nomes; preencher os valores oficiais a partir de src/styles.css. */
:root {
  --mcm-brand-primary: var(--primary);
  --mcm-brand-primary-foreground: var(--primary-foreground);
  --mcm-brand-secondary: var(--secondary);
  --mcm-brand-secondary-foreground: var(--secondary-foreground);
  --mcm-brand-accent: var(--accent);
  --mcm-background: var(--background);
  --mcm-foreground: var(--foreground);
  --mcm-surface: var(--card);
  --mcm-surface-foreground: var(--card-foreground);
  --mcm-surface-muted: var(--muted);
  --mcm-muted-foreground: var(--muted-foreground);
  --mcm-border: var(--border);
  --mcm-input: var(--input);
  --mcm-focus-ring: var(--ring);
  --mcm-destructive: var(--destructive);
}
```

> **Verificar compatibilidade com Tailwind CSS v4 e a implementação concreta antes de aplicar.** As variáveis originais acima são nomes convencionais em shadcn, **não constam confirmadas individualmente** no inventário disponibilizado. Onde não existirem, mapear para equivalentes atuais sem quebrar tema.

### Catálogo de tokens

| Família | Tokens exigidos | Regra |
|---|---|---|
| Marca | `brand-primary`, `brand-secondary`, `brand-accent`, `on-brand` | Valores aprovados e centralizados, sem hardcode por tela |
| Fundo e superfícies | `background`, `surface`, `surface-muted`, `card`, `popover` | Escala visual reproduzível em claro/escuro |
| Texto | `foreground`, `muted-foreground`, `inverse-foreground` | Contraste e pesos coerentes |
| Borda e interação | `border`, `input`, `focus-ring`, `hover`, `disabled` | Foco visível, ações diferenciáveis |
| Navegação | `nav-bg`, `nav-fg`, `nav-active`, `nav-hover`, `nav-border` | Aplicar ao cabeçalho atual |
| Estado | `success`, `warning`, `error`, `info`, `pending`, `blocked`, `archived` | Usar texto/ícone além da cor |
| Gráficos | `chart-1` ... `chart-5`, `positive`, `negative`, `neutral` | Legenda, tooltip e acessibilidade |
| Impressão | `print-text`, `print-border`, `print-muted`, `print-page` | A4, preto/cinza legível e QR íntegro |

### Semântica inicial sugerida, sujeita a contraste e tema

Os valores abaixo **são valores de referência do modelo visual, não a paleta institucional MCM**: sucesso `#16A34A`, erro `#DC2626`, atenção `#D97706` e informação `#2563EB`. Evitar atribuir significado apenas à cor. Aplicar equivalentes adequados ao tema, se houver tokens existentes que já cumpram esses papéis.

### Status de domínio como texto

Solicitações, retiradas, Vales, importações e documentos **não compartilham uma enumeração universal**. O componente `StatusBadge` deve receber **status reais** e traduzi-los para intenções visuais, sem inventar estados ou alterar transições permitidas no banco.

## 9. Tipografia

| Nível | Uso | Regra proposta |
|---|---|---|
| Título de página | Localização e tarefa primária | Um H1 semântico por tela |
| Título de seção | Agrupar módulos/formulários | H2/H3 progressivos |
| Título de card | KPI, resumo, bloco | Não competir com título da página |
| Texto base | Instruções e dados | Leitura clara em desktop/mobile |
| Label | Campos de formulário | Sempre visível quando possível |
| Metadado | Datas, códigos, detalhes | Menor, porém acessível |
| Dado numérico | Quantidades, valores, períodos | Alinhamento/tabulação consistente; não truncar valores críticos sem detalhe |

**Fonte operacional provisória:** Barlow, respeitando a implementação atual, com `system-ui` como fallback. Os tamanhos/pesos atuais precisam ser capturados da aplicação para evitar um redesign inesperado. Na impressão de fichas, manter fonte embutível/disponível ou fallback consistente.

## 10. Espaçamento, grids, densidade e medidas

A escala **proposta** utiliza múltiplos de 4px, compatíveis com o modelo: `4, 8, 12, 16, 24, 32, 40, 48, 64`. Manter o layout atual até auditoria dos valores existentes. Tokens de largura e espaçamento de cabeçalho devem ser inspecionados, sem assumir sidebar ou container fixo arbitrário.

- Telas operacionais: densidade média; formulários de múltiplos EPIs legíveis sem excesso de rolagem por seção.
- Dashboard financeiro: densidade equilibrada, filtros separados de métricas e legendas.
- Tabelas: largura dinâmica com colunas essenciais, sem cortar identificadores críticos.
- Diálogos: header, corpo com scroll previsível e footer acessível, sem botões escondidos.
- Mobile: ações principais acessíveis com uma mão quando possível; alvo de toque conforme critérios de acessibilidade do produto.

## 11. Layouts do produto

| Layout | Aplicação | Evidência e limite |
|---|---|---|
| `AuthLayout` | `/` | Página pública de acesso testada em desktop/mobile pela auditoria |
| `AppLayout` horizontal | Área autenticada | `app-layout.tsx` relatado; preservar, não gerar sidebar automaticamente |
| `DashboardLayout` | `/dashboard` | Visuais financeiros restritos a SMS/Gestor; não carregar dados sem permissão |
| `OperationalFlowLayout` | Solicitação, atendimento, retirada | Variação de uso do layout existente, com passos e estados claros |
| `AuditDocumentLayout` | Auditoria, dossiê, documentos | Priorização de evidências, integridade, histórico |
| `PrintA4Layout` | Fichas/documentos emitidos | Separar impressão e navegação, respeitar multipágina |
| `PublicVerificationLayout` | `/verificar-documento/$protocolo` | Resposta pública mínima, sem dados desnecessários |
| `ErrorFallbackLayout` | 401/403/404/500/offline | Preferir fallback no roteador atual; não criar rotas extras sem justificativa |

**Alinhamento:** marca e ações no cabeçalho coerentes; breadcrumbs quando acrescentarem contexto, sem substituir títulos; menus por perfil ocultam tarefas irrelevantes, mas **não concedem permissão**.

## 12. Marca e assinatura visual

Toda assinatura exibida deve ser **exclusivamente a marca institucional autorizada pela MCM**. Não incluir créditos, selos, assinaturas de empresas terceiras ou elementos de outros projetos em login, footer, tela Sobre, PDF, CSS ou prompt persistido. O componente de marca existente é referência de implementação, sujeito à validação do asset real.

## 13. Padrões de tela e jornada

- **Solicitações:** número/obra/colaborador/itens/status em hierarquia clara; devolução ao TST evidenciada com motivo; falta de estoque com ação de acompanhamento.
- **Retirada:** cabeçalho de operação e itens, aviso de pré-condições, biometria, aceite único e confirmação somente após resultado real. Separar captura/validação de conclusão final.
- **Biometria:** enquadramento e instruções claras, status de estação, tentativa, indisponibilidade, permissão de câmera, rejeição e sucesso, sem mensagens de assinatura legada.
- **Contingência:** painel de operação física e anexo; **não** oferecer a finalização digital offline.
- **Documentos:** cabeçalho legível, protocolo, integridade e impressão A4. Não expor dados sensíveis fora do contexto autorizado.
- **Vale Desconto:** motivo e estado apresentados sem confundir decisão gerencial com entrega do EPI; não alterar a dependência funcional pendente sem autorização.
- **Dashboards:** filtros e período explícitos, fontes dos dados quando disponível, erro visível quando consulta falha; custo não deve ser exibido para TST/Almoxarife.

## 14. Componentes e variantes

| Componente | Variantes / estados | Mobile e acessibilidade | Observação |
|---|---|---|---|
| `Button` | primário, secundário, outline, ghost, destrutivo; loading/disabled | Alvo de toque, ícone com nome acessível | Não acionar duas vezes a mesma retirada |
| `IconButton` | default, quiet, destrutivo | Tooltip/aria-label | Menus de linha e fechamento |
| `Input` / `Textarea` | default, requerido, erro, readonly | Label persistente, helper/erro vinculado | Não depender de placeholder |
| `Combobox` | pesquisa remota, loading, vazio, erro | Sheet/Popover controlado | Colaborador, EPI, obra |
| `Select` | único, desabilitado, erro | Opções acessíveis | Listas pequenas |
| `DatePicker` | único, intervalo, inválido | Locale pt-BR | Históricos e dashboards |
| `FileUpload` | sem arquivo, enviando, falha, pronto | Mostra extensão/tamanho | Ficha física, fotos conforme autorização |
| `Card` / `MetricCard` | neutro, sucesso, alerta | Valores longos, detalhes | Financeiro apenas com permissão |
| `StatusBadge` | semântica derivada do domínio | Texto além da cor | Não cria novos estados de negócio |
| `DataTable` | filtro, ordenação, paginação, vazio, erro | CardList adaptada | Não simular paginação backend |
| `FilterBar` | recolhida, expandida | Sheet/drawer | Preservar filtros |
| `Dialog` / `AlertDialog` | info, confirmação, destrutivo | Foco, ESC, botões acessíveis | Header/Body/Footer |
| `Toast` / `Alert` | sucesso, info, atenção, erro | Não depender só de toast para falha crítica | Sonner relatado |
| `Skeleton` / `EmptyState` / `ErrorState` | por área de tela | Ação de retry quando cabível | Erro ≠ ausência de dados |
| `CameraCaptureStatus` | iniciando, pronto, capturando, negado, indisponível | Sem preview persistente indevido | UI somente, não motor biométrico |
| `OfflineBanner` | online, instável, offline, pendente local | Persistente enquanto relevante | Não prometer aceite offline |
| `ProtocolCard` / `DocumentPreview` | emitido, verificando, falha | Compartilhamento sem exposição excessiva | QR/hash dependem do servidor |
| `PrintToolbar` | prévia/imprimir/voltar | Opção de impressão quando suportada | Separar UI e conteúdo A4 |

### Componente obrigatório para estados críticos

Todo componente que inicia uma mutação deve prever: `idle → submitting → success/error`, com bloqueio de duplo clique. **Exibir sucesso só após confirmação da operação**. Um spinner no botão não demonstra que a operação backend é idempotente; isso é requisito técnico separado.

## 15. Padrões de operações, listagens e formulários

1. **Listagem:** busca, filtros, ordenação e indicação fiel da abrangência do resultado. Sem `total` confiável, não exibir contagem suposta.
2. **Criação:** validação inline e instruções suficientes; formulário longo em página/sheet apropriado.
3. **Edição:** manter identificador e histórico quando a regra exigir; mensagem de estado e confirmação com origem real.
4. **Cancelamento ou invalidação:** diálogo explicando consequência, motivo e permissão; não permitir ação inexistente.
5. **Correção de solicitação devolvida:** conservar número original e fornecer contexto do motivo e histórico.
6. **Operação com vários EPIs:** manter agrupamento dos itens, quantidades e único aceite da retirada conforme regra declarada.
7. **Estado de falta de estoque:** apresentar continuidade do pedido; não interpretar como cancelamento.
8. **Formulários sensíveis:** `aria-describedby` nos erros, não limpar dados do usuário após falha recuperável.

## 16. DataTable e experiência responsiva

| Dispositivo | Recomendação | Critério de aceite |
|---|---|---|
| Desktop | Tabela com colunas importantes, filtros e ação por linha | Não esconder número do pedido/retirada e status |
| Tablet | Redução controlada de colunas e menu de ações secundárias | Consulta mantém filtros e contexto |
| Mobile | CardList por registro, filtros em sheet, ordenação em select, ação primária visível | Mesmos registros, permissões e filtros do desktop |

**Dependência técnica:** a auditoria relata limite de 500 registros em listas relevantes. A interface pode indicar que a consulta é limitada **se houver informação confiável para tanto**, mas **não deve simular total de registros ou paginação de servidor**. Paginação real requer revisão da consulta/RPC apropriada e autorização técnica posterior.

## 17. Estados de interface

| Estado | Visual esperado | Ação permitida |
|---|---|---|
| `loading` | Indicador e descrição contextual | Aguardar sem repetir mutação |
| `skeleton` | Estrutura aproximada de tabela/card | Sem dados falsos |
| `empty` | “Nenhum registro encontrado” somente se a consulta for bem-sucedida | Limpar filtros ou cadastrar, se autorizado |
| `error` | “Não foi possível carregar os dados” | Tentar novamente, detalhes técnicos não expostos |
| `success` | Resultado confirmado e persistido | Próxima ação explícita |
| `forbidden` | “Você não tem permissão para esta operação” | Retornar à área permitida |
| `unauthorized` | Sessão expirada ou inexistente | Voltar ao login |
| `not_found` | Recurso realmente inexistente | Voltar à lista; não usar como fallback para erro de rede |
| `offline` | Banner “Sem conexão” com funções disponíveis | Consultas locais permitidas; **sem aceite digital** |
| `pending` | Operação aguardando estado externo | Acompanhar, sem informar conclusão |
| `integration_error` | Fonte externa indisponível | Mostrar atualização pendente e responsável |
| `biometric_rejected` | Verificação não aprovada | Orientação de nova tentativa conforme regra aprovada |
| `biometric_unavailable` | Estação/câmera/serviço indisponível | Encaminhar contingência física autorizada |

## 18. Feedback, mensagens e confirmação

**Padronização proposta:** mensagens curtas, específicas, sem dados sensíveis, com instruções de recuperação. Erros de campo no campo; erros operacionais persistentes em alerta; sucesso simples por toast Sonner; ação destrutiva por diálogo de confirmação. Somente registrar sucesso após retorno do serviço responsável.

| Contexto | Mensagem sugerida | Condição de exibição |
|---|---|---|
| Listagem sem dados | “Nenhum registro encontrado para os filtros informados.” | Consulta válida concluída sem resultados |
| Falha de listagem | “Não foi possível consultar os registros. Tente novamente.” | Erro de rede/servidor |
| Sem permissão | “Seu perfil não possui acesso a esta operação.” | Autorização negada |
| Falha biométrica | “Não foi possível confirmar a identidade. Verifique as orientações e tente novamente.” | Falha com retry permitido |
| Offline | “Sem conexão. A confirmação digital de recebimento não está disponível.” | Estado offline comprovado |
| Falta de estoque | “Item indisponível. A solicitação permanece em acompanhamento.” | Status real registrado |
| Sucesso de entrega | “Retirada registrada com sucesso.” | Somente após persistência confirmada |
| PDF gerado | “Documento preparado para impressão.” | Documento/preview efetivamente disponível |
| E-mail solicitado | “Solicitação de envio registrada.” | Não afirmar entregue sem evento de entrega |
| Dados de custo indisponíveis | “Não foi possível atualizar os indicadores financeiros.” | Erro real da consulta financeira |

**Aviso:** texto não aprova regra de fluxo. Mensagens relacionadas a ciência de Vale, consentimento biométrico e retenção dependem de SMS/Jurídico/Produto.

## 19. Erros e recuperação

- 401: sessão não válida; oferecer novo login, sem limpar processo persistido por pressuposição.
- 403: falta de permissão; não revelar dados protegidos.
- 404: recurso realmente inexistente, separado de erro de consulta.
- 409: conflito de status ou concorrência; informar atualização necessária.
- 422: apontar campos inválidos ou regra negada.
- 429: informar indisponibilidade temporária sem repetição agressiva.
- 500/503: falha de serviço ou integração; registrar suporte sem stack trace.
- Offline: consultar apenas dados locais autorizados; proibir conclusão digital/biometria.
- Rota pública de protocolo: sem enumeração informativa ou dados pessoais excedentes; revisão de segurança necessária.

## 20. Permissões visuais por papel e obra

| Ação / área | TST | Almoxarife | SMS | Gestor |
|---|---|---|---|---|
| Criar/corrigir solicitação | Sim | Não | Sim | Não |
| Atender e concluir retirada | Não | Sim | Não | Não |
| Consultar histórico operacional | Sim | Sim | Sim | Não |
| Biometria na entrega | Não | Sim | Configuração/consulta | Não |
| Auditoria e ficha consolidada | Não | Não | Sim | Não |
| Administração de acessos | Não | Não | Sim | Não |
| Custos e indicadores financeiros | Não | Não | Sim | Sim, apenas obras autorizadas |
| Decidir Vale | Não | Não | Consulta/gestão | Sim, apenas obras autorizadas |

A matriz é **declaração funcional do idealizador**, não certificação da implementação. Toda regra de ocultação deve acompanhar guard de rota e checagem **servidor/RLS/RPC**. No frontend, não montar ou carregar dados financeiros para TST/Almoxarife para depois escondê-los com CSS. Nunca presumir ALMOXARIFE ativo quando o perfil não carregar; exibir estado de carregamento/erro apropriado, sem corrigir a política server-side nesta fase.

## 21. Adaptações opcionais e integrações

- **Multi-tenant/white-label:** não há evidência de exigência; a Central é um produto corporativo da MCM com restrição por obra, o que **não equivale** a multi-tenant.
- **Apdata:** UI de status de última sincronização, avisos e falhas somente quando houver campos/serviços reais disponíveis; não inventar botão “Conectado” sem validação.
- **SIGOB:** UI pode indicar origem de CA e valores, respeitando segregação de custos; não simular saldos ou movimentos.
- **Biometria:** indicar estado da estação e do serviço; configurar simulação apenas no ambiente explicitamente destinado a teste.
- **E-mail:** distinguir pedido de envio, aceitação pelo provedor, confirmação de entrega, bounce e falha **quando esses estados realmente existirem**; não exibir como funcional um webhook inexistente.
- **Página pública:** restringe-se à consulta técnica do protocolo; não aplicar padrões de landing, funil comercial ou captação de leads.

## 22. Indicadores, gráficos e dados financeiros

- Dashboard SMS e Gestor utiliza cards e gráficos com origem e período claros.
- Gestor visualiza apenas obras autorizadas; TST e Almoxarife nunca visualizam custos, inclusive em tooltips, exportações, APIs e HTML oculto.
- Card de KPI precisa suportar BRL extenso e valor completo acessível; preferir formatação `pt-BR` sem arredondamento silencioso.
- Erro de RPC ou ausência de ingestão SIGOB não pode ser exibido como “R$ 0,00” se não há zero confirmado.
- Comparações por função/obra e recortes históricos dependem de decisões técnicas de temporalidade; não alterar cálculo neste documento.
- Legenda e descrição de gráficos não dependem apenas de cor; selecionar intervalos deve refletir filtros efetivos.

## 23. Documentos, impressão e evidências

A-01 relata `src/styles.css` com CSS A4 e emissão por impressão do navegador. A interface deve contemplar:

- Cabeçalho institucional MCM e identificação correta do documento, sem acrescentar informações não fornecidas.
- Quebra multipágina estável; evitar divisão de assinatura, tabela ou QR.
- Protocolo e QR legíveis em impressão preto e branco.
- Aviso de impressão/arquivo gerado diferente de aceite de retirada.
- Ficha de contingência anexada como evidência, sem exibição pública irrestrita.
- A função de hash e verificação é responsabilidade do serviço; alterar estilo não pode alterar conteúdo comprobatório ou payload assinado.

**Homologação de impressão:** A4, primeira página e multipágina, impressão local e PDF do navegador, caracteres acentuados, QR e longos históricos; **não testada**.

## 24. Acessibilidade e internacionalização

- Labels de campo visíveis; `aria-describedby` em erro/helper.
- Navegação por teclado, tabulação lógica, foco visível, gerenciamento de foco em dialogs/sheets.
- Alvos de toque adequados no mobile, inclusive câmera e menus.
- Contraste de texto, borda e status inspecionado em claro/escuro.
- Todos os ícones acionáveis têm nome acessível e estados; status usa texto e ícone.
- Alertas persistentes de serviço indisponível e ação crítica anunciados de modo apropriado.
- Interface em português brasileiro, datas `dd/MM/yyyy` e moeda `BRL` quando aplicáveis; timezone da operação a confirmar.
- Fluxo de biometria deve prever alternativa operacional **física em contingência**, jamais concluir digital sem prova aprovada.
- Redução de movimentos conforme preferência de sistema quando houver transições.

**Estado de validação:** requisitos definidos; testes automatizados/manuais de acessibilidade não foram apresentados.

## 25. Modo escuro, PWA e conectividade

- **Dark mode:** A-01 relata tokens claro/escuro, mas nenhuma auditoria visual completa foi feita; revisar contraste e legibilidade por tela antes de habilitar/garantir suporte. Não usar inversão automática de cores de documentos.
- **PWA:** arquivos `manifest.webmanifest` e `sw.js` aparecem no inventário; não é prova de instalação e caching seguros. Não autorizar cache biométrico ou fechamento digital offline sob pretexto de PWA.
- **Offline:** UI deve separar consulta/cadastro preparado localmente de pendências de sincronização; todas as ações de entrega e biometria são indisponíveis sem conectividade, conforme necessidade declarada.
- **Sessão offline local de 24h:** política relatada, sujeita a aprovação técnica; mensagens não podem transformar janela de cache em autenticação corporativa plena.

## 26. Motion e interfaces inteligentes

Motion mínimo para progresso de operação, carregamento e feedback. Evitar parallax, animações narrativas, Lottie pesado ou microinterações excessivas num sistema operacional interno. Respeitar `prefers-reduced-motion` e não ocultar falhas por animação. **Orquestração de IA generativa, chat, RAG ou agentes não foi identificada**; biometria facial é uma integração especializada, não justificativa para inventar interface de IA.

## 27. Matriz tela → layout → componente → estado → dispositivo

As 13 rotas abaixo são **relatadas na auditoria**, não verificadas por navegação autenticada independente. Ações e componentes são **diretrizes de experiência** a adaptar ao código, não declaração de existência de novos componentes.

| Tela/rota | Layout | Componentes prioritários | Estados críticos | Desktop → Tablet → Mobile | Perfis / atenção |
|---|---|---|---|---|---|
| `/` Acesso | Auth | LoginForm, MarcaMCM, Alert, PasswordField | loading, invalid, unauthorized, success | Duas colunas se houver → compacto → coluna única | Público; não presumir perfil |
| `/dashboard` | Dashboard | MetricCard, ChartCard, DateRange, ErrorState | loading, empty, error, forbidden, partial_data | Grid → grid reduzido → cards empilhados | SMS/Gestor; custos restritos |
| `/solicitacoes` | App | DataTable/CardList, Filters, ItemForm, StatusBadge | loading, empty, error, pending, forbidden | Tabela → colunas essenciais → cards/filters sheet | TST/SMS/Almox: ações diferentes |
| `/retiradas` | App | DataTable/CardList, StatusBadge, Filters | loading, empty, error, forbidden | Tabela → reduzida → cards | Almoxarife/SMS; demais conforme permissão real |
| `/retiradas/$retiradaId` | Operational | ItemsSummary, CameraStatus, ConfirmAction | loading, biometric_pending/rejected, offline, error, success | Seções → pilha → etapas verticais | Aceite único, sem offline digital |
| `/auditoria` | Audit | FilterBar, EventTable, EvidenceBadge | loading, empty, error, forbidden | Tabela → resumida → cards | SMS |
| `/auditoria/$aceiteId` | Audit | EvidenceTimeline, IntegrityCard, ConfirmDialog | loading, verified, error, forbidden | 2 colunas → 1 coluna → fluxo vertical | SMS; operações sensíveis |
| `/substituicao/$aceiteId` | Audit | Details, ReasonForm, ConfirmDialog | loading, validation_error, conflict, success | Seções → compacto → 1 coluna | SMS; não alterar RPC sem decisão |
| `/documentos` | Audit | Search, DocumentCard, FilterBar | loading, empty, error, forbidden | Grid → reduzido → cards | SMS |
| `/documentos/emitidos/$documentoId` | PrintA4 | DocumentPreview, PrintToolbar, QR | loading, error, print_ready | A4 com controles → toolbar compacta → prévia adaptada | SMS; impressão multipágina |
| `/biometria` | App | CameraStatus, ConnectionBanner, SettingsPanels | connecting, unavailable, failure, ready | Painel → colunas → 1 coluna | SMS; piloto não produtivo |
| `/admin` | Settings | Tabs, Forms, DataTable/CardList, UploadReport | loading, partial_import, error, success | Áreas → abas → seções móveis | SMS; importação não atômica relatada |
| `/verificar-documento/$protocolo` | PublicVerification | ProtocolCard, StatusAlert | checking, valid, invalid, error, limited | Centro → centro → 1 coluna | Público; limitar detalhes |

### Matriz de uso e aceitação por viewport

| Classe | Exemplo para teste | Validações |
|---|---|---|
| Mobile estreito | 360×800 | Sem overflow lateral; botões de ação e cards navegáveis |
| Mobile típico | 390×844 | Menus, formulários e filtros completos |
| Tablet | 768×1024 | Tabelas reduzidas e menus acessíveis |
| Desktop | 1280×800 | Gráficos, tabelas e ações legíveis |
| Wide | 1440×900 | Densidade e largura máxima adequadas |
| Impressão | A4 210×297mm | Paginação, margens, QR e assinatura legíveis |

As dimensões são **cenários de teste propostos**, não resultados de testes já executados.

## 28. Correções de consistência visual a executar no Lovable

**Todos os lotes exigem aprovação do escopo e verificação de diff antes de serem aplicados.**

| Lote | Prioridade | Problema reportado | Alteração de UI permitida | Bloqueio/limite |
|---|---|---|---|---|
| UI-01 | Alta | Erro aparece como lista vazia | Separar empty/error/forbidden/not-found e criar retry | Sem alterar tratamento servidor ou inventar total |
| UI-02 | Alta | Dashboard cai para zero em erro | Mostrar erro/ausência de dados e origem/período | Não mudar RPC nem cálculo |
| UI-03 | Alta | Listas limitadas | Melhorar filtros e indicar limite real quando informado | Paginação server-side depende da engenharia |
| UI-04 | Alta | Textos biométricos legados | Atualizar instruções e mensagens de captura/validação | Não modificar motor ou aceitar demo |
| UI-05 | Alta | Estados de solicitação pouco claros | Melhorar status, contexto de devolução e falta de estoque | Não criar transição nova |
| UI-06 | Alta | Offline com legado | Banner e distinção de preparação × conclusão | Não reativar aceite offline |
| UI-07 | Média | Importação pode ser parcial | Apresentar resultados e rejeições retornados | Não alterar algoritmo de importação |
| UI-08 | Média | Documentos com hardcode | Aplicar tokens e revisar impressão | Não alterar hash, protocolo ou conteúdo probatório |
| UI-09 | Alta | Responsividade não comprovada | Revisar header atual, formulários, tabelas, foco/contraste | Não introduzir sidebar sem decisão |
| UI-10 | Alta | Cliques repetidos e falhas | Loading, disabled e mensagens recuperáveis | Não afirmar idempotência que não existe |

**Risco de alteração de código na auditoria:** A-01 declara mudanças para corrigir compilação e atualizar pacotes; antes das correções visuais, conferir o estado atual e preservar evidências do build. Não acionar novamente uma “auditoria somente leitura” que edite dependências.

## 29. Instruções e prompt operacional para Lovable

### Diretrizes para cada lote

1. Usar **somente** fatos e referências da aplicação atual. Se componente/arquivo não existir, informar e propor alternativa, sem criar infraestrutura paralela.
2. Alterar apenas UI, acessibilidade, CSS, composição e mensagens aprovadas, preservando dados, chamadas, rotas e estados de domínio.
3. Exibir antes um inventário de arquivos afetados e o motivo da mudança. Não executar migração, deploy ou integrações reais.
4. Não criar mock financeiro, simular sucesso biométrico ou substituir RPC por estado local.
5. Após cada lote, relatar diff, build/typecheck disponíveis, telas afetadas, riscos e testes manuais recomendados.
6. Não enviar a ferramentas externas os documentos de método interno; usar apenas este artefato neutro e escopo da correção.

### Prompt neutro de execução visual (modelo de adaptação por lote)

```text
Você está trabalhando na aplicação existente “Central de EPIs MCM” no Lovable.
Objetivo: corrigir exclusivamente a experiência visual e a responsividade do lote de interface aprovado, mantendo o comportamento funcional e as integrações atuais.

REGRAS DE NÃO ALTERAÇÃO
- Preserve autenticação, RLS, RPCs PostgreSQL, migrations, Edge Functions, banco, Storage, validação facial, fluxos de aceite, histórico financeiro, rotas e conectores.
- Não crie dados fictícios, não execute entregas, não faça novas migrações nem reconfigure serviços corporativos.
- Não use identidade, créditos ou logotipos de terceiros.
- Mantenha TanStack Router/Start e o cabeçalho horizontal existentes.
- Se houver uma dependência técnica ou regra conflitante, não implemente a mudança: reporte BLOQUEADO_POR_DEPENDENCIA.

ESCOPO VISUAL DO LOTE
[INSERIR UI-01...UI-10 E ARQUIVOS AUTORIZADOS]

ACEITE
- Estados loading/empty/error/forbidden diferenciados.
- Responsividade real, sem perda de ações.
- Mensagens em pt-BR e acessibilidade por teclado/foco.
- Nenhuma regressão em autenticação, operações, documentos e permissões.

Primeiro apresente o plano e arquivos impactados. Execute apenas o lote autorizado e retorne evidências verificáveis e diff resumido.
```

**Este modelo não é uma autorização para executar todos os lotes em uma chamada.**

## 30. Handoff para engenharia de frontend

| Área | Contrato de experiência | Responsabilidade de engenharia posterior |
|---|---|---|
| Identidade/tokens | Reusar tokens e assets MCM validados | Manter classes/CSS compatíveis com o projeto e exportação |
| Rotas | Preservar mapa de 13 telas e permissões | Auditar guards do TanStack Router e navegação direta |
| Listas | Erro ≠ vazio; mobile CardList | Paginação e filtros reais via dados/consultas suportados |
| Formulários | Labels, validação, bloqueio de duplo submit | Schemas/hooks/mutations consistentes |
| Autenticação | Loading/sem perfil, não inferir acesso | Garantia em Auth/RLS/RPC |
| Biométrico | Feedback e estado de câmera | Provedor, prova de vida e vínculo da validação à retirada |
| Offline | Banner e função limitada | Revisar fila legada, sessão local e políticas |
| Documentos | A4, QR e prévia confiáveis | Segurança de Storage, hash e fluxo de emissão |
| Integrações | Status verificável de sincronização | Conectores e contratos Apdata/SIGOB/e-mail |
| Financeiro | Segregação e erro informativo | Permissões server-side e histórico imutável |

## 31. Governança e decisões em aberto

| ID | Decisão | Situação |
|---|---|---|
| DS-DEC-01 | Valores oficiais de cor, logo e cargas da Barlow | REQUER_DECISAO/INSPECAO |
| DS-DEC-02 | Permanência definitiva do header horizontal | Manter por padrão; redesign exige autorização |
| DS-DEC-03 | Necessidade de dark mode já na primeira implantação | REQUER_DECISAO |
| DS-DEC-04 | Padrão de cards mobile e densidade de tabela | PROPOSTO, a validar por usuários |
| DS-DEC-05 | Mensagens de consentimento/ciência biométrica | REQUER_DECISAO jurídico/segurança |
| DS-DEC-06 | Mensagem de Vale sem bloquear entrega | REQUER_DECISAO funcional |
| DS-DEC-07 | Separação de informação pública de protocolo | REQUER_REVISAO de segurança |
| DS-DEC-08 | Política visual de funcionamento offline e PWA | REQUER_DECISAO técnica |

As decisões deverão ser registradas em `docs/decisions/decision-log.md` após homologação pelos responsáveis.

## 32. Critérios de aceite e avaliação de maturidade

**Maturidade visual atual:** `Nível 2–3 ESTIMADO` (há marca/tokens/componentes, porém falta validação ampla de estados, mobile e acessibilidade). **Nível alvo antes da exportação:** Nível 4 visual, se todos os testes críticos forem cumpridos; Nível 5 apenas depois de documentação/handoff e governança efetivamente aprovados. Classificação não equivale à maturidade global de sistema relatada por A-01.

| ID | Critério verificável | Situação documental |
|---|---|---|
| CA-DS-01 | Identidade MCM sem assinatura terceirizada | Especificado; ativo deve ser inspecionado |
| CA-DS-02 | Tokens capturados do código real, sem paleta inventada | **PENDENTE** de inspeção |
| CA-DS-03 | Barlow carregada ou fallback aprovado | **PENDENTE** de inspeção |
| CA-DS-04 | Layout horizontal preservado sem redesign inadvertido | Especificado |
| CA-DS-05 | 13 rotas cobertas na matriz | Atendido documentalmente |
| CA-DS-06 | Componentes e estados descritos | Atendido documentalmente |
| CA-DS-07 | Mobile CardList/filters sheet sem perder funções | Especificado; teste pendente |
| CA-DS-08 | Listas distinguem erro de vazio | Especificado; implementação pendente |
| CA-DS-09 | Dashboard não mostra erro como custo zero | Especificado; implementação pendente |
| CA-DS-10 | Interface não apresenta aceite offline como válido | Especificado; teste pendente |
| CA-DS-11 | Texto e status biométrico sem assinatura legada | Especificado; validação pendente |
| CA-DS-12 | TST/Almoxarife sem dados financeiros nas telas | Especificado; testes servidor necessários |
| CA-DS-13 | Contraste, teclado, foco, toque testados | **PENDENTE** |
| CA-DS-14 | Light/dark e impressão A4 multi-página testados | **PENDENTE** |
| CA-DS-15 | Mensagens de sucesso somente após resposta persistida | Especificado; teste pendente |
| CA-DS-16 | Alterações Lovable isoladas por lote com diff e build | Planejado |
| CA-DS-17 | Separação clara entre UI e engenharia | Atendido documentalmente |
| CA-DS-18 | Handoff técnico e decisões documentados | Atendido parcialmente; aprovação pendente |

## 33. Checklist de revisão e próximos passos

- [x] Cenário Lovable existente utilizado, sem supor frontend isolado.
- [x] Confronto com questionário, auditoria, requisitos e fluxos.
- [x] Matriz de 13 rotas, 10 lotes, componentes e estados.
- [x] Responsividade, permissões, acessibilidade, impressos e integrações considerados.
- [x] Definido que não há motivo comprovado para IA generativa ou motion avançado.
- [x] Limite de alteração para Lovable explicitado.
- [ ] Verificar paleta, fontes, assets e CSS reais no editor/código.
- [ ] Revisar padrões com TST, Almoxarife, SMS e Gestão.
- [ ] Aprovar ou ajustar decisões DS-DEC-01 a DS-DEC-08.
- [ ] Confirmar dados de impressão e acesso por perfil em ambiente seguro.
- [ ] Preparar blueprint técnico de frontend a partir deste contrato visual.
- [ ] Autorizar e executar os ajustes no Lovable em lotes pequenos, com evidências.
- [ ] Executar nova revisão visual/regressão antes da exportação.

**Próxima etapa:** especificação técnica do frontend, mantendo o TanStack Start/Router existente até decisão arquitetural fundamentada; depois, correções visuais controladas dentro do Lovable e exportação preservando código e serviços de domínio.

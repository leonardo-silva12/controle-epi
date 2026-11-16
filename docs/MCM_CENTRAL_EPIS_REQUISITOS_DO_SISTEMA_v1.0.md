# CENTRAL DE EPIs MCM — REQUISITOS DO SISTEMA

> **Documento:** MCM-REQ-001 | **Versão:** 1.0 | **Data:** 12/11/2026  
> **Estado:** EM REVISÃO — requisitos candidatos, sem aprovação funcional ou homologação técnica  
> **Base:** questionário do idealizador, auditoria do Lovable (12/11/2026), Fato e Contexto, Brief Mestre e Discovery v1.0  
> **Momento:** aplicação existente no Lovable; definição funcional e de frontend antecede exportação ao repositório corporativo.  
> **Aviso:** “código reportado” não significa funcionalidade validada; contratos e políticas do Cloud devem ser verificados independentemente.

## 0. Metadados, fontes e governança de requisitos

**Responsáveis por elaboração:** consolidação documental assistida. **Produto/SMS/TI/QA/Jurídico:** revisores e aprovadores ainda não nomeados. Nenhuma linha classificada como `Draft` equivale a autorização de implementação.

| Ref. | Fonte | Contribuição | Confiança |
| --- | --- | --- | --- |
| Q-01 | Questionário do idealizador | Objetivos, perfis, funcionalidades, 14 regras declaradas e aceitação final | Alta como declaração funcional; sem teste |
| A-01 | Auditoria produzida pelo Lovable em 12/11/2026 | Telas, SQL/RPC, integrações parciais, riscos e limites | Média/alta como inspeção relatada; não verificada independentemente |
| D-00 | Diagnóstico técnico consolidado v1.0 | Inventário e riscos por domínio | Derivado de A-01; não duplica comprovação |
| D-01 | Fato e Contexto v1.0 | Problema, públicos e causas preliminares | Preenchido; aceite pendente |
| D-02 | Brief Mestre v1.0 | Visão, escopo, fases, valor e entregáveis | Preenchido; aceite pendente |
| D-03 | Discovery Técnica e Estratégica v1.0 | Hipóteses, riscos, matrizes e direções propostas | Nível 3 provisório, sem comprovação de campo |
| E-01 | Diretriz do responsável pelo projeto | Concluir definição funcional/UX e ajustes frontend no Lovable, depois exportar | Decisão de processo declarada |

**Classificação de requisitos:** `Must` = obrigatório para operação corporativa conforme recorte; `Should` = importante e negociável no planejamento; `Could` = melhoria; `Won’t` = fora do escopo. **Status de aprovação:** todos os RFs estão em `Draft`. **Situação de código:** campo separado (`REPORTADO_IMPLEMENTADO`, `PARCIAL`, `PENDENTE`, `REQUER_DECISAO`).

**Princípios:** não inventar meta numérica sem baseline; não presumir que recurso existente é homologado; nunca introduzir permissão financeira por mudança visual; não submeter dados pessoais a testes de homologação sem autorização; preservar todas as decisões pendentes.

## 1. Papel, escopo e limites do catálogo de requisitos

Este catálogo define **o que** a Central deve oferecer e **como comprovar** o resultado. A lógica de fluxo detalhada será especificada no documento funcional; contratos de API, schema, estratégia de autenticação, infra e mecanismos SQL finais serão especificados tecnicamente após a exportação, quando apropriado.

**Escopo da fase atual:** documentar requisitos de todas as camadas, mas permitir no Lovable **somente correções de UX, Design System, navegação e frontend com comportamento preservado e critérios aprovados**. Os itens do catálogo que impliquem alteração de RLS, SQL, migrations, biometria, integrações ou custos devem aguardar decisão e execução técnica própria.

## 2. Situação atual relatada e riscos de interpretação

A auditoria relatou 13 telas, 32 tabelas com RLS, 31 migrations, quatro buckets privados, dois serviços externos em código e funcionalidades persistentes. O projeto não deve ser tratado como frontend mockado sem backend. Ao mesmo tempo, não houve homologação ponta a ponta das telas autenticadas, biometria, integrações, envio de e-mail, concorrência, restauração e segurança.

**Desvios relatados com consequência de requisito:** (a) RPCs antigas de aceite ainda executáveis; (b) classificação/custo histórico potencialmente mutáveis; (c) integrações corporativas incompletas; (d) limite de 500 registros; (e) erros de consulta mascarados; (f) ausência de testes; (g) fallback de perfil e bootstrap administrativo inconsistentes. Alterações pontuais de código/dependências ocorreram durante a própria auditoria, apesar do escopo original de leitura.

## 3. Fluxo de definição, aprovação e implementação

1. Revisar este catálogo com idealizador, SMS, representantes operacionais, Gestão e TI.
2. Resolver explicitamente decisões que alteram comportamento antes de classificar requisitos dependentes como aprovados.
3. Descrever fluxos principais, alternativos e exceções por funcionalidade, preservando identificadores RF/RN/RP/RX.
4. Definir Design System e frontend; preparar lotes pequenos de correções no Lovable, com baseline e diff.
5. Validar telas afetadas sem alterar automaticamente regras SQL/RLS/Edge, conteúdo sensível ou integrações.
6. Exportar código para GitHub MCM, inventariar os serviços gerenciados ainda dependentes e elaborar etapas técnicas de integração/homologação.

**Registro de decisões proposto:** `docs/decisions/decision-log.md`. Responsáveis indicados no documento são áreas sugeridas, não atribuições formalmente aceitas.

## 4. Entradas estruturadas (YAML)

```yaml
project:
  name: "Central de EPIs MCM"
  document_id: "MCM-REQ-001"
  version: "1.0"
  status: "em_revisao"
  owner: "a_definir"
  created_at: "2026-11-12"
  execution_mode: "projeto_existente_no_lovable_com_backend_gerenciado"
  source_documents: ["Q-01", "A-01", "D-00", "D-01", "D-02", "D-03", "E-01"]
  approval_required_by: ["Produto", "SMS", "TI", "QA"]
  approval_additional_when_applicable: ["Juridico/Privacidade", "RH/Financeiro"]
requirement_governance:
  statuses: ["Draft", "Ready for Review", "Approved", "In Development", "Implemented", "Validated", "Deprecated"]
  evidence_statuses: ["DECLARADO", "RELATADO_EM_AUDITORIA", "INFERIDO", "RECOMENDADO", "NAO_IDENTIFICADO", "REQUER_DECISAO"]
  priority_method: "MoSCoW"
  traceability_required: true
  changed_after_approval_requires_impact_review: true
  decision_log_path: "docs/decisions/decision-log.md"
current_state:
  frontend: "React / TanStack Start / Router / Vite, reportado"
  backend: "PostgreSQL RPC/RLS/triggers + Edge Functions, reportado"
  integrations: "Apdata/SIGOB parcial; biometria/e-mail nao homologados"
  deployment: "Lovable Cloud; exportacao ainda nao realizada"
  confidence: "media: codigos/estruturas reportados, execucao autenticada nao validada"
delivery:
  current_stage: "documentacao e ajustes de frontend no Lovable"
  next_stage: "exportacao para GitHub MCM apos validacao visual/funcional"
  scope_guard: "nao alterar backend/SQL/RLS/integacoes durante lote visual sem aprovacao especifica"
  infrastructure_target: "REQUER_DECISAO"
  preserved_backend_required: true
specialization:
  corporate_integrations_required: true
  public_marketing_or_seo_required: false
  public_document_verification_requires_privacy_controls: true
  motion_required_only_for_functional_feedback: true
  ai_agent_or_llm_requirement_identified: false
```

## 5. Saídas esperadas e critérios gerais

Entregáveis deste catálogo: requisitos funcionais individualizados, requisitos não funcionais testáveis, UX e telas, dados, regras, permissões, integrações e operação, matrizes de rastreabilidade, classificação de bloqueios, planos de testes e handoff para documentação funcional/frontend/engenharia. **Nenhum item é tecnicamente homologado só por estar escrito ou por existir código.**

## 6. Estrutura de Conteúdo


### 6.0 Blueprint executivo de requisitos

```yaml
requirements_blueprint:
  project: "Central de EPIs MCM"
  execution_mode: "lovable_existente_com_backend_gerenciado"
  source_documents: ["Q-01", "A-01", "D-01", "D-02", "D-03"]
  totals:
    functional: 37
    non_functional: 23
    experience: 18
    data: 17
    permissions: 16
    business_rules: 32
    integrations: 6
    operational: 15
    motion: 3
    functional_must: 35
    functional_should: 2
    acquisition: 0  # Sem demanda de marketing; verificador publico possui requisito de privacidade
    ai_orchestration: 0  # Nenhum LLM/agent comprovado ou solicitado
  approval: "todos os itens em Draft; sem aprovacao tacita"
  blocked_or_contested: ["RF-001", "RF-009", "RF-010", "RF-012", "RF-013", "RF-014", "RF-018", "RF-020", "RF-021", "RF-022", "RF-025", "RF-026", "RF-027", "RF-028", "RF-032", "RF-033", "RF-036"]
  implementation_before_export: "somente frontend/design aprovado no Lovable"
  implementation_after_export: "engenharia, integracoes e homologacao"
  readiness:
    maturity_level: 3
    ready_for_functional_spec: true
    ready_for_frontend_spec_with_decisions: true
    ready_for_unrestricted_technical_implementation: false
  decision_log_required: true
```

### 6.1 Resumo executivo dos requisitos

**Capacidade central:** solicitação multitem, atendimento, entrega digital com comprovação biométrica exclusiva, contingência física documentada, periodicidade, histórico íntegro, custos SIGOB protegidos, Vale Desconto, documentos e governança de acesso por obra. A aplicação já implementa parte substancial segundo auditoria, mas há divergências de regra e falta homologação.

**Fase de implementação distinta:** requisitos de operação corporativa não significam que devem ser executados agora no Lovable. O trabalho imediato no Lovable fica restrito às melhorias de interface aprovadas, sem mudanças de infraestrutura e domínio.

### 6.2 Requisitos Funcionais (RF) — catálogo e detalhamento

| ID | Requisito | Prioridade | Estado documental | Código/realidade | Fase |
| --- | --- | --- | --- | --- | --- |
| RF-001 | Autenticação e acesso corporativo | Must | Draft | Código real reportado; fallback de ALMOXARIFE e bootstrap inconsistentes. | Lovable UI + Engenharia |
| RF-002 | Restringir operações por perfil e obra | Must | Draft | RLS e RPC relatadas; matriz de testes não executada. | Engenharia |
| RF-003 | Cadastrar solicitação de EPIs | Must | Draft | Implementado em código segundo auditoria; falta teste de integração. | Lovable UI + Engenharia |
| RF-004 | Acompanhar solicitações e estados | Must | Draft | Implementação parcial para consulta completa/feedback. | Lovable UI + Engenharia |
| RF-005 | Corrigir e reenviar devolução | Must | Draft | Código reportado; versionamento completo de itens não demonstrado. | Engenharia + UI |
| RF-006 | Iniciar atendimento no Almoxarifado | Must | Draft | Reportado implementado; concorrência não testada. | Engenharia |
| RF-007 | Registrar falta de estoque e liberação | Must | Draft | Código real reportado; estoque ainda manual. | Lovable UI + Engenharia |
| RF-008 | Devolver ao TST para correção | Must | Draft | Reportado implementado. | Lovable UI + Engenharia |
| RF-009 | Cancelar solicitação conforme estado | Must | Draft | Contrato de quem cancela ainda precisa de confirmação funcional. | Engenharia |
| RF-010 | Consultar e avaliar periodicidade | Must | Draft | Regras reais reportadas; recálculo histórico e referência anterior pendentes. | Engenharia + UI |
| RF-011 | Gerenciar periodicidade e severidade | Must | Draft | UI e tabelas reportadas; versionamento/efeito histórico pendente. | Engenharia |
| RF-012 | Cadastrar referência facial quando necessário | Must | Draft | Adapter parcial; serviço definitivo ausente. | Engenharia |
| RF-013 | Verificar identidade facial no recebimento | Must | Draft | Parcial: antifraude piloto, serviço externo não homologado. | Engenharia |
| RF-014 | Concluir retirada com único aceite | Must | Draft | Regra atual reportada, mas caminhos legados ainda executáveis. | Engenharia |
| RF-015 | Bloquear aceite digital offline | Must | Draft | UI restringe, legado permanece ativo. | Lovable UI + Engenharia |
| RF-016 | Registrar entrega física em contingência | Must | Draft | Implementação em código reportada; conferência de assinatura é manual. | Lovable UI + Engenharia |
| RF-017 | Consultar histórico operacional de retiradas | Must | Draft | Funcionalidade reportada; completude e teste por perfil pendentes. | Lovable UI + Engenharia |
| RF-018 | Preservar histórico de entrega | Must | Draft | Parcial: retiradas protegidas, derivações históricas pendentes. | Engenharia |
| RF-019 | Administrar perfis e vínculos por obra | Must | Draft | Mecanismos reportados; sincronização externa não comprovada. | Engenharia |
| RF-020 | Sincronizar colaboradores e vínculos via Apdata | Must | Draft | Receptor parcial reportado; coletor externo ausente. | Engenharia |
| RF-021 | Atualizar catálogo, CA e descrição via SIGOB | Must | Draft | Espelho reportado; ingestão real ausente. | Engenharia |
| RF-022 | Capturar custo SIGOB por entrega | Must | Draft | Parcial: custo histórico pode ser atualizado sem trilha equivalente. | Engenharia |
| RF-023 | Conciliar movimentos/estoque com SIGOB | Must | Draft | Pendente: falta conector de movimentos/saldo. | Engenharia |
| RF-024 | Exibir indicadores financeiros por obra | Must | Draft | Implementação reportada; dados dependem de SIGOB e erros podem parecer zeros. | Lovable UI + Engenharia |
| RF-025 | Comparar custos por função e obra | Should | Draft | Implementado reportado com risco de população histórica mutável. | Engenharia |
| RF-026 | Gerar Vale Desconto por perda | Must | Draft | Regras implementadas reportadas; ciência/condição de entrega conflitante. | Engenharia |
| RF-027 | Decidir abono ou não abono de Vale | Must | Draft | Parcial: ciência do Vale parece condicionar conclusão. | Engenharia |
| RF-028 | Emitir e encaminhar Vale não abonado | Must | Draft | Edge Function reportada; envio real não exercitado e gravações podem falhar silenciosament | Engenharia |
| RF-029 | Emitir ficha consolidada por colaborador | Must | Draft | Código reportado; PDF via impressão no navegador, sem homologação completa. | Lovable UI + Engenharia |
| RF-030 | Auditar aceites, substituições e integridade | Must | Draft | Reportado implementado; limite 500 e testes não realizados. | Lovable UI + Engenharia |
| RF-031 | Verificar documento por protocolo público | Must | Draft | Rota pública reportada; análise profunda de exposição pendente. | Lovable UI + Engenharia |
| RF-032 | Importar colaboradores sob controle | Should | Draft | Implementado reportado; atomicidade e regra de R.E. pendentes. | Lovable UI + Engenharia |
| RF-033 | Exibir status de conectividade e pendências | Must | Draft | Existência reportada; segurança, retenção e sincronização não testadas. | Lovable UI + Engenharia |
| RF-034 | Consultar dados com paginação completa | Must | Draft | GAP confirmado pelo relato; depende de APIs/RPC com paginação. | Lovable UI (condicional) + Engenharia |
| RF-035 | Apresentar falhas operacionais diferenciadas | Must | Draft | Parcial relatado; correção UI priorizada. | Lovable UI |
| RF-036 | Preservar integridade na exportação e transição | Must | Draft | Planejado; sem exportação ainda. | Transição pós-Lovable |
| RF-037 | Produzir rastreabilidade técnica e operacional | Must | Draft | Estruturas reportadas; análise independente de completude não executada. | Engenharia |

#### RF-001 — Autenticação e acesso corporativo

**Descrição:** Autenticar usuários operacionais e gerenciais com sessão controlada e mensagens claras, sem conceder privilégios por estado do frontend.

**Objetivo do usuário:** Entrar na Central de forma segura.

**Atores afetados:** TST, Almoxarife, SMS, Gestor

**Fonte:** Q-01; A-01 §9. **Evidência indicada:** `src/routes/index.tsx; src/hooks/use-sessao.ts`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Código real reportado; fallback de ALMOXARIFE e bootstrap inconsistentes.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Conta habilitada e credenciais válidas.

**Pós-condições:** Sessão associada a identidade/perfil recuperado no serviço.

**Critérios de aceite candidatos:**
- Credenciais inválidas não iniciam sessão e mostram erro sem revelar detalhes sensíveis.
- Perfil ausente ou inativo não recebe privilégios operacionais nem financeiros por fallback de interface.

**Relacionamentos:** RN-001, RN-002; RP-001; RX-001; RD-001; TST-001. **Telas:** `/`. **Entidades:** profiles.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-02`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-002 — Restringir operações por perfil e obra

**Descrição:** Aplicar autorização efetiva por papel, perfil ativo e obras concedidas, em todos os recursos e consultas, independente do menu.

**Objetivo do usuário:** Operar somente no escopo autorizado.

**Atores afetados:** Todos os usuários autenticados

**Fonte:** Q-01; A-01 §9. **Evidência indicada:** `RLS, tem_acesso_obra e funções financeiras relatadas`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** RLS e RPC relatadas; matriz de testes não executada.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Sessão válida e vínculos vigentes.

**Pós-condições:** Apenas ações e registros autorizados são retornados.

**Critérios de aceite candidatos:**
- Acesso direto por URL a recurso não autorizado retorna negativa, sem dados da obra.
- Alterar parâmetro de obra/identificador não amplia o acesso à consulta ou mutation.

**Relacionamentos:** RN-002, RN-003; RP-001, RP-002; RNF-002; TST-002. **Telas:** `Todas as rotas autenticadas`. **Entidades:** profiles,usuarios_obras,obras.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-003 — Cadastrar solicitação de EPIs

**Descrição:** Permitir que TST ou SMS crie solicitação para colaborador/obra autorizados com um ou vários itens, quantidades e motivos.

**Objetivo do usuário:** Solicitar materiais necessários ao trabalho.

**Atores afetados:** TST, SMS

**Fonte:** Q-01; A-01 §7. **Evidência indicada:** `src/routes/_authenticated/solicitacoes.tsx; RPC criar_solicitacao_epi`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementado em código segundo auditoria; falta teste de integração.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Colaborador elegível, obra autorizada e catálogo acessível.

**Pós-condições:** Solicitação persistida com identificador único e itens relacionados.

**Critérios de aceite candidatos:**
- Pedido com vários EPIs é gravado com um único número; reenvio do mesmo token não gera duplicata.
- Itens, quantidades e motivos inválidos são rejeitados sem gravação parcial.

**Relacionamentos:** RN-004, RN-005; RP-003; RD-003; RX-002; RI-002; TST-003. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_itens.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-004 — Acompanhar solicitações e estados

**Descrição:** Exibir status, número, histórico de eventos e pendências de solicitações visíveis à obra do usuário.

**Objetivo do usuário:** Acompanhar pedidos sem consulta manual ao almoxarifado.

**Atores afetados:** TST, Almoxarife, SMS

**Fonte:** Q-01; A-01 §5. **Evidência indicada:** `/solicitacoes; eventos e limite 500 relatados`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementação parcial para consulta completa/feedback.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Acesso válido ao histórico operacional.

**Pós-condições:** Lista e detalhe representam o estado persistente e suas transições.

**Critérios de aceite candidatos:**
- Uma solicitação devolvida exibe motivo e próximo passo, sem perder o número.
- Erro de busca e limite de resultados não podem ser apresentados como lista integral vazia.

**Relacionamentos:** RN-006; RP-004; RX-003, RX-006; RD-003; TST-004. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_eventos.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-005 — Corrigir e reenviar devolução

**Descrição:** Permitir ao TST ou SMS corrigir pedido devolvido preservando ID, número e trilha de eventos, com histórico das alterações de itens.

**Objetivo do usuário:** Corrigir pendências sem recriar o processo.

**Atores afetados:** TST, SMS

**Fonte:** Q-01; A-01 §8. **Evidência indicada:** `RPC atualizar_solicitacao_epi; itens recriados`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Código reportado; versionamento completo de itens não demonstrado.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia + UI.

**Pré-condições:** Solicitação em DEVOLVIDA_TST e usuário autorizado.

**Pós-condições:** Mesmo pedido retorna ao fluxo, com versão rastreável.

**Critérios de aceite candidatos:**
- Após a correção o número não muda e ficam registrados autor, data, motivo e itens anteriores/novos.
- Não se altera pedido já concluído por esse fluxo.

**Relacionamentos:** RN-006; RP-003; RD-003, RD-004; TST-005. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-006 — Iniciar atendimento no Almoxarifado

**Descrição:** Permitir que Almoxarife da obra inicie atendimento válido e vincule uma única retirada ao pedido.

**Objetivo do usuário:** Converter pedido em atendimento rastreado.

**Atores afetados:** Almoxarife

**Fonte:** Q-01; A-01 §8. **Evidência indicada:** `RPC iniciar atendimento; índice parcial único`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Reportado implementado; concorrência não testada.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Pedido PENDENTE e itens aptos a atendimento.

**Pós-condições:** Pedido EM_ATENDIMENTO com retirada AGUARDANDO_ACEITE.

**Critérios de aceite candidatos:**
- Dois atendimentos concorrentes não criam duas retiradas para a mesma solicitação.
- Usuário de outra obra ou perfil sem permissão recebe negativa.

**Relacionamentos:** RN-004, RN-007; RP-005; RD-005; TST-006. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,retiradas,retirada_itens.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-007 — Registrar falta de estoque e liberação

**Descrição:** Permitir ao Almoxarife registrar itens indisponíveis, estado de espera e posterior retomada sem cancelar automaticamente a solicitação.

**Objetivo do usuário:** Controlar pendências por falta de EPI.

**Atores afetados:** Almoxarife

**Fonte:** Q-01; A-01 §8. **Evidência indicada:** `/solicitacoes; RPCs de estoque; saldo SIGOB não consultado`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Código real reportado; estoque ainda manual.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Pedido em etapa compatível de atendimento.

**Pós-condições:** Estado AGUARDANDO_ESTOQUE com eventos; retomada autorizada.

**Critérios de aceite candidatos:**
- Registrar falta de estoque mantém pedido e número; não conclui retirada.
- Após liberação, pedido retorna à etapa prevista sem perder o histórico.

**Relacionamentos:** RN-008; RP-005; RX-004; RI-003; TST-007. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_eventos.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-008 — Devolver ao TST para correção

**Descrição:** Permitir ao Almoxarife devolver solicitação com justificativa, sem apagar sua identificação ou eventos.

**Objetivo do usuário:** Solicitar ajuste formalmente.

**Atores afetados:** Almoxarife

**Fonte:** Q-01; A-01 §8. **Evidência indicada:** `/solicitacoes; RPC de devolução`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Reportado implementado.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Pedido em estado que aceite devolução.

**Pós-condições:** Pedido DEVOLVIDA_TST e motivo registrado.

**Critérios de aceite candidatos:**
- Devolução exige justificativa e mantém identificador original.
- A tela do TST apresenta motivo, conteúdo e orientação de correção.

**Relacionamentos:** RN-006; RP-005; RX-004; TST-008. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_eventos.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-009 — Cancelar solicitação conforme estado

**Descrição:** Permitir cancelamento apenas a usuário autorizado, em estados permitidos, com trilha de auditoria e sem excluir pedido concluído.

**Objetivo do usuário:** Encerrar pedidos inadequados sem apagar evidências.

**Atores afetados:** TST/SMS conforme regra de autorização a validar

**Fonte:** Q-01; A-01 §8. **Evidência indicada:** `Constraint de estados e RPC de cancelar`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Contrato de quem cancela ainda precisa de confirmação funcional.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Solicitação cancelável e perfil/obra elegíveis.

**Pós-condições:** Estado CANCELADA com autor, motivo e data.

**Critérios de aceite candidatos:**
- Pedido concluído não é alterado para cancelado por operação comum.
- Tentativa de cancelar pedido incompatível é recusada sem efeito colateral.

**Relacionamentos:** RN-009; RP-006; RD-004; TST-009. **Telas:** `/solicitacoes`. **Entidades:** solicitacoes_epi,solicitacao_epi_eventos.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-11`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-010 — Consultar e avaliar periodicidade

**Descrição:** Exibir prazo e condição de substituição por código de EPI e severidade da obra, com justificativa em caso de antecipação.

**Objetivo do usuário:** Evitar reposições fora da regra sem impedir necessidades de segurança.

**Atores afetados:** TST, Almoxarife, SMS

**Fonte:** Q-01; A-01 §§7–8. **Evidência indicada:** `epi_periodicidades; avaliar_periodicidade_epi`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Regras reais reportadas; recálculo histórico e referência anterior pendentes.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia + UI.

**Pré-condições:** Cadastro de EPI, parâmetros de severidade e histórico disponíveis.

**Pós-condições:** Classificação explicável e contextualizada no momento da decisão.

**Critérios de aceite candidatos:**
- Alerta de antecipação informa critério e permite seguir somente conforme regra aprovada.
- Alterar periodicidade após entrega não muda silenciosamente a classificação histórica registrada.

**Relacionamentos:** RN-010, RN-011; RP-003; RD-006; RX-005; TST-010. **Telas:** `/solicitacoes, /admin`. **Entidades:** epi_periodicidades,retirada_item_controle.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-03, DEC-REQ-04`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-011 — Gerenciar periodicidade e severidade

**Descrição:** Permitir ao SMS administrar parâmetros de periodicidade e severidade sob validação e trilha, sem alteração retroativa silenciosa.

**Objetivo do usuário:** Manter regras corporativas auditáveis.

**Atores afetados:** SMS

**Fonte:** Q-01; A-01 §7. **Evidência indicada:** `/admin; epi_periodicidades`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** UI e tabelas reportadas; versionamento/efeito histórico pendente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Admin autorizado; parâmetros em faixa válida.

**Pós-condições:** Nova configuração válida e histórico de mudança consultável.

**Critérios de aceite candidatos:**
- Usuário operacional não consegue alterar períodos ou severidade.
- Toda mudança registra valores anterior/novo, autor e vigência quando definida.

**Relacionamentos:** RN-010, RN-011; RP-010; RD-006; TST-011. **Telas:** `/admin`. **Entidades:** epi_periodicidades,obras.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-03`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-012 — Cadastrar referência facial quando necessário

**Descrição:** Permitir cadastro presencial controlado pelo Almoxarife quando não houver foto apta do Apdata, com validação e política de dados.

**Objetivo do usuário:** Habilitar reconhecimento facial legítimo.

**Atores afetados:** Almoxarife (operação); SMS (governança)

**Fonte:** Q-01; A-01 §13. **Evidência indicada:** `biometria-piloto.tsx; biometria-local.ts`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Adapter parcial; serviço definitivo ausente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Colaborador identificado; serviço biométrico autorizado e disponível.

**Pós-condições:** Referência vinculada à identidade com evidência e tratamento de dados apropriados.

**Critérios de aceite candidatos:**
- Sem foto válida do Apdata, o fluxo indica cadastro presencial e não simula reconhecimento concluído.
- Indisponibilidade do motor ou falta de autorização impede cadastro sem registrar falso sucesso.

**Relacionamentos:** RN-012, RN-013; RP-007; RD-008; RI-005; RX-007; TST-012. **Telas:** `/retiradas/$retiradaId, /biometria`. **Entidades:** biometria_cadastros,colaboradores.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-01, DEC-REQ-10`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-013 — Verificar identidade facial no recebimento

**Descrição:** Exigir reconhecimento facial aprovado com prova de vida conforme política homologada, associado especificamente à retirada corrente.

**Objetivo do usuário:** Comprovar identidade antes da confirmação digital.

**Atores afetados:** Almoxarife e colaborador recebedor

**Fonte:** Q-01; A-01 §§7,11,13. **Evidência indicada:** `biometria-real/index.ts; biometria-provider.ts`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Parcial: antifraude piloto, serviço externo não homologado.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Retirada AGUARDANDO_ACEITE; motor e conexão disponíveis.

**Pós-condições:** Verificação identificada, válida e vinculada à retirada.

**Critérios de aceite candidatos:**
- Reconhecimento negado, expirado, de outra retirada ou com fraude suspeita não permite concluir.
- Modo demonstração nunca é aceito como prova real de identidade.

**Relacionamentos:** RN-012, RN-014; RP-007; RD-008; RI-005; TST-013. **Telas:** `/retiradas/$retiradaId`. **Entidades:** biometria_verificacoes,biometria_vinculos_aceite.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-01, DEC-REQ-10`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-014 — Concluir retirada com único aceite

**Descrição:** Registrar uma única retirada por solicitação e um único aceite por retirada, atrelado à biometria válida não reutilizável, com itens, hora e responsável.

**Objetivo do usuário:** Concluir entrega digital com evidência única.

**Atores afetados:** Almoxarife

**Fonte:** Q-01; A-01 §§8,12,17. **Evidência indicada:** `aceites_epi.retirada_id UNIQUE; registrar_recebimento_epi_biometrico; RPCs antigas`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Regra atual reportada, mas caminhos legados ainda executáveis.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Verificação real aprovada para retirada corrente e itens conferidos.

**Pós-condições:** Retirada CONCLUIDA, aceite imutável e eventos de entrega.

**Critérios de aceite candidatos:**
- Repetir a confirmação não cria segundo aceite ou retirada.
- API/RPC antiga ou caminho offline não permite concluir nova entrega contrariando a regra biométrica.

**Relacionamentos:** RN-004, RN-014, RN-015; RP-007; RD-005,RD-007,RD-008; TST-014. **Telas:** `/retiradas/$retiradaId`. **Entidades:** retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-01`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-015 — Bloquear aceite digital offline

**Descrição:** Permitir preparação/consulta e eventualmente fila de solicitações offline conforme política, mas proibir validação facial e conclusão digital sem conexão.

**Objetivo do usuário:** Não produzir aceitações digitais sem validação real.

**Atores afetados:** TST, Almoxarife

**Fonte:** Q-01; A-01 §§7,15,17. **Evidência indicada:** `offline-status.tsx; sincronizacao-offline.ts`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** UI restringe, legado permanece ativo.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Conexão indisponível ou sessão local válida.

**Pós-condições:** UI explica limitações; nenhuma retirada digital é concluída offline.

**Critérios de aceite candidatos:**
- Offline não habilita botão de confirmação biométrica ou digital.
- Fila legada de aceites não é reprocessada para criar nova entrega digital fora da política.

**Relacionamentos:** RN-015, RN-016; RP-007; RX-008; RD-009; TST-015. **Telas:** `/solicitacoes, /retiradas/$retiradaId`. **Entidades:** preparacoes_offline,retiradas,aceites_epi.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-01`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-016 — Registrar entrega física em contingência

**Descrição:** Permitir registrar posteriormente entrega feita em ficha física assinada, com dados de data real, itens, responsável e anexo, sem fingir validação biométrica.

**Objetivo do usuário:** Regularizar operação em obras sem conectividade.

**Atores afetados:** Almoxarife

**Fonte:** Q-01; A-01 §§7,12. **Evidência indicada:** `registrar_contingencia_epi; contingencia_documentos`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementação em código reportada; conferência de assinatura é manual.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Conexão restaurada; ficha assinada disponível.

**Pós-condições:** Movimento de contingência persistido, anexo vinculado e auditável.

**Critérios de aceite candidatos:**
- Sem anexo obrigatório ou data/item inválidos, registro é recusado.
- Documento possui acesso restrito e referência verificável, com distinção explícita de entrega física.

**Relacionamentos:** RN-016, RN-017; RP-008; RD-009; RX-009; TST-016. **Telas:** `/solicitacoes`. **Entidades:** contingencia_documentos,retiradas,solicitacoes_epi.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-017 — Consultar histórico operacional de retiradas

**Descrição:** Exibir entregas do colaborador e da obra com dados históricos e sem exposição de custos aos perfis operacionais.

**Objetivo do usuário:** Localizar comprovações de fornecimento.

**Atores afetados:** TST, Almoxarife, SMS

**Fonte:** Q-01; A-01 §5. **Evidência indicada:** `/retiradas; limite 500`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Funcionalidade reportada; completude e teste por perfil pendentes.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Usuário autenticado e obra autorizada.

**Pós-condições:** Histórico consultável, filtrável e completo no recorte.

**Critérios de aceite candidatos:**
- Uma entrega antiga além dos primeiros 500 registros continua localizável.
- TST/Almoxarife não recebem campos de custo nem por exportação/consulta direta.

**Relacionamentos:** RN-002, RN-018; RP-004; RX-006; RD-005; TST-017. **Telas:** `/retiradas, /retiradas/$retiradaId`. **Entidades:** retiradas,retirada_itens.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-018 — Preservar histórico de entrega

**Descrição:** Proteger dados de entrega, CA, custo, obra/função e regra vigente no momento da retirada, admitindo somente retificações auditáveis aprovadas.

**Objetivo do usuário:** Manter trilha confiável ao longo do tempo.

**Atores afetados:** SMS, gestores, auditores autorizados

**Fonte:** Q-01; A-01 §§12,17. **Evidência indicada:** `triggers de imutabilidade; custo e controle recalculáveis`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Parcial: retiradas protegidas, derivações históricas pendentes.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Entrega concluída e referências oficiais capturadas.

**Pós-condições:** Evidência histórica íntegra, com alterações de correção versionadas quando aplicáveis.

**Critérios de aceite candidatos:**
- Mudança posterior de severidade, função ou custo não sobrescreve silenciosamente o estado histórico.
- Tentativa de edição comum de retirada concluída é rejeitada e registrada quando aplicável.

**Relacionamentos:** RN-011, RN-018, RN-019; RP-009; RD-005,RD-006,RD-010; TST-018. **Telas:** `/auditoria, /documentos`. **Entidades:** retiradas,retirada_item_controle,retirada_item_custos.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-03, DEC-REQ-05, DEC-REQ-06`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-019 — Administrar perfis e vínculos por obra

**Descrição:** Permitir ao SMS conceder, suspender e consultar perfis, obras autorizadas e exceções manuais sem conceder automaticamente direitos financeiros.

**Objetivo do usuário:** Controlar quem acessa cada operação.

**Atores afetados:** SMS

**Fonte:** Q-01; A-01 §§7,9. **Evidência indicada:** `/admin; usuarios_obras origem_acesso`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Mecanismos reportados; sincronização externa não comprovada.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Administrador autorizado e usuário válido.

**Pós-condições:** Configuração persistida com origem, autor e histórico.

**Critérios de aceite candidatos:**
- Adicionar exceção manual não é apagado por sincronização Apdata.
- Usuário fora do SMS não consegue atribuir acesso administrativo ou outra obra.

**Relacionamentos:** RN-002, RN-020; RP-010; RD-001,RD-002; RI-001; TST-019. **Telas:** `/admin`. **Entidades:** profiles,usuarios_obras,obras.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-020 — Sincronizar colaboradores e vínculos via Apdata

**Descrição:** Consumir dados oficiais de colaborador, R.E., lotação/Folha, obra, transferências e situação de vínculo com idempotência e conciliação.

**Objetivo do usuário:** Evitar acesso e cadastro desatualizados.

**Atores afetados:** TI/integrador; SMS como destinatário da conferência

**Fonte:** Q-01; A-01 §13. **Evidência indicada:** `sincronizar_acessos_apdata; INTEGRACAO-APDATA.md`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Receptor parcial reportado; coletor externo ausente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Contrato/credenciais autorizados e origem Apdata disponível.

**Pós-condições:** Espelho consistente com logs e exceções preservadas.

**Critérios de aceite candidatos:**
- Transferência atualiza acessos derivados da Folha sem remover vínculos MANUAL.
- Reprocessamento do mesmo lote não duplica colaborador, obra ou vínculo.

**Relacionamentos:** RN-003, RN-020; RP-010; RD-001,RD-002; RI-001; TST-020. **Telas:** `/admin`. **Entidades:** colaboradores,usuarios_obras,obras.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-08`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-021 — Atualizar catálogo, CA e descrição via SIGOB

**Descrição:** Consumir catálogo oficial de materiais, códigos e CA com rastreabilidade de origem e disponibilidade dos dados necessários.

**Objetivo do usuário:** Selecionar EPIs corretos e documentáveis.

**Atores afetados:** Integrador; TST/Almoxarife como consumidores

**Fonte:** Q-01; A-01 §13. **Evidência indicada:** `catalogo_epi_sigob; CUSTOS-SIGOB.md`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Espelho reportado; ingestão real ausente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Contrato SIGOB e acesso aprovados.

**Pós-condições:** Catálogo consultável com origem/atualização identificadas.

**Critérios de aceite candidatos:**
- Um código sem CA válido é sinalizado para revisão segundo política aprovada.
- Atualização de catálogo não altera automaticamente o CA registrado em entrega concluída.

**Relacionamentos:** RN-019, RN-021; RD-011; RI-002; TST-021. **Telas:** `/solicitacoes, /admin`. **Entidades:** catalogo_epi_sigob,retirada_itens.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-09`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-022 — Capturar custo SIGOB por entrega

**Descrição:** Associar custo unitário/total oficial aos itens efetivamente entregues, com data, origem e correção versionada quando aprovada.

**Objetivo do usuário:** Gerar gestão financeira rastreável.

**Atores afetados:** Integrador; SMS/Gestor para consulta

**Fonte:** Q-01; A-01 §13. **Evidência indicada:** `retirada_item_custos; trigger relatado`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Parcial: custo histórico pode ser atualizado sem trilha equivalente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Movimento efetivo com correspondência SIGOB.

**Pós-condições:** Snapshot financeiro por item recuperável apenas por perfil autorizado.

**Critérios de aceite candidatos:**
- Custo não aparece para TST/Almoxarife mesmo após inspeção direta das consultas.
- Corrigir custo após entrega preserva valor anterior, justificativa e trilha; não altera silenciosamente documentos emitidos.

**Relacionamentos:** RN-018, RN-019, RN-022; RP-011; RD-010; RI-003; TST-022. **Telas:** `/dashboard`. **Entidades:** retirada_item_custos,retirada_itens.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-05`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-023 — Conciliar movimentos/estoque com SIGOB

**Descrição:** Identificar divergências entre retiradas registradas na Central e movimentos de materiais no SIGOB, sem duplicar contabilizações.

**Objetivo do usuário:** Assegurar consistência entre operação e inventário.

**Atores afetados:** Integrador/SMS/Almoxarifado conforme papel

**Fonte:** Q-01; A-01 §13. **Evidência indicada:** `README e controle manual de estoque`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Pendente: falta conector de movimentos/saldo.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Movimentos central e SIGOB disponíveis.

**Pós-condições:** Divergências rastreadas e encaminhadas.

**Critérios de aceite candidatos:**
- Reprocessamento não duplica movimentação de material.
- Falha SIGOB preserva a retirada já confirmada e gera pendência de conciliação visível ao autorizado.

**Relacionamentos:** RN-021, RN-022; RP-010; RI-003; TST-023. **Telas:** `/solicitacoes, /admin`. **Entidades:** retirada_itens,catalogo_epi_sigob.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-09`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-024 — Exibir indicadores financeiros por obra

**Descrição:** Exibir custos e indicadores de EPIs por período, obra, colaborador e material, filtrados à autorização do SMS/Gestor e origem oficial de dados.

**Objetivo do usuário:** Acompanhar custos e reposições.

**Atores afetados:** SMS, Gestor de Obra

**Fonte:** Q-01; A-01 §§5,7,15. **Evidência indicada:** `/dashboard; RPCs financeiras`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementação reportada; dados dependem de SIGOB e erros podem parecer zeros.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Dados financeiros conciliados; perfil/obra autorizados.

**Pós-condições:** Indicadores coerentes com o recorte e detalhamento disponível.

**Critérios de aceite candidatos:**
- Gestor de Obra A não enxerga valores da obra B por URL, RPC ou filtro.
- Erro ou ausência de custo não é representado como custo zero sem identificação da condição.

**Relacionamentos:** RN-002, RN-022; RP-011; RX-010; RD-010; RI-003; TST-024. **Telas:** `/dashboard`. **Entidades:** retirada_item_custos,retiradas,obras.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-025 — Comparar custos por função e obra

**Descrição:** Oferecer comparação entre colaboradores da mesma função e contexto autorizado, com recorte temporal definido e origem transparente.

**Objetivo do usuário:** Identificar comportamento de consumo e oportunidade de melhoria.

**Atores afetados:** SMS, Gestor de Obra

**Fonte:** Q-01; A-01 §§8,17. **Evidência indicada:** `RPC de comparativo por função/obra atual`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementado reportado com risco de população histórica mutável.

**Prioridade:** `Should`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Dados históricos suficientes e regra temporal aprovada.

**Pós-condições:** Comparativos sem alteração silenciosa ao ocorrer transferência.

**Critérios de aceite candidatos:**
- Transferir colaborador de obra não reclassifica indicadores históricos sem regra explicitamente aprovada.
- Sem base comparável, a interface informa indisponibilidade em vez de ranking enganoso.

**Relacionamentos:** RN-023; RP-011; RX-010; RD-012; TST-025. **Telas:** `/dashboard`. **Entidades:** colaboradores,obras,retirada_item_custos.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-06`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-026 — Gerar Vale Desconto por perda

**Descrição:** Gerar e rastrear Vale Desconto quando a entrega/reposição decorre de perda, com vínculo a pedido/retirada e cálculo dependente de custo oficial.

**Objetivo do usuário:** Tratar evento financeiro com evidência.

**Atores afetados:** Sistema; Gestor/SMS como consultores

**Fonte:** Q-01; A-01 §§7–8. **Evidência indicada:** `vales_desconto; triggers e estados`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Regras implementadas reportadas; ciência/condição de entrega conflitante.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Motivo perda registrado; evento elegível.

**Pós-condições:** Vale com estado e histórico vinculados à retirada.

**Critérios de aceite candidatos:**
- Evento de perda gera Vale conforme regra aprovada sem duplicação.
- Ausência de custo não impõe valor inventado e é apresentada como pendência de valoração.

**Relacionamentos:** RN-024; RP-012; RD-013; RI-003; TST-026. **Telas:** `/dashboard, /retiradas/$retiradaId`. **Entidades:** vales_desconto,vale_desconto_itens.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-07`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-027 — Decidir abono ou não abono de Vale

**Descrição:** Permitir ao Gestor autorizado pela obra registrar decisão de abonar ou não abonar Vale, com justificativa e trilha; SMS possui consulta conforme matriz declarada.

**Objetivo do usuário:** Dar decisão gerencial rastreável.

**Atores afetados:** Gestor (decisão); SMS (consulta)

**Fonte:** Q-01; A-01 §§8,17. **Evidência indicada:** `/dashboard; RPC de decisão; status do Vale`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Parcial: ciência do Vale parece condicionar conclusão.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Vale elegível e obra autorizada.

**Pós-condições:** Vale decidido, autor/data registrados e evento auditável.

**Critérios de aceite candidatos:**
- Gestor de outra obra e SMS em modo consulta não conseguem deliberar sobre o Vale.
- Decisão e qualquer eventual ciência não podem impedir entrega de EPI necessária à segurança, conforme regra final aprovada.

**Relacionamentos:** RN-024, RN-025; RP-012; RD-013; TST-027. **Telas:** `/dashboard`. **Entidades:** vales_desconto,vale_desconto_eventos.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-07`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-028 — Emitir e encaminhar Vale não abonado

**Descrição:** Emitir PDF de Vale não abonado e encaminhar para os contatos administrativos oficiais da obra, registrando estados de geração, aceite pela API e entrega efetiva quando possível.

**Objetivo do usuário:** Encaminhar documento ao administrativo.

**Atores afetados:** Sistema; SMS/Gestor em consulta autorizada

**Fonte:** Q-01; A-01 §§7,13,18. **Evidência indicada:** `enviar-vale-desconto/index.ts; Resend`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Edge Function reportada; envio real não exercitado e gravações podem falhar silenciosamente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Vale não abonado; destinatário Apdata disponível.

**Pós-condições:** PDF protegido, evento e encaminhamento rastreáveis.

**Critérios de aceite candidatos:**
- Falha no provedor não é registrada como entrega concluída; possibilidade de reprocessar sem duplicar.
- A Central não aplica desconto de folha automaticamente sem processo jurídico/administrativo aprovado.

**Relacionamentos:** RN-025, RN-026; RP-012; RI-001, RI-006; RD-013; TST-028. **Telas:** `/dashboard`. **Entidades:** vale_desconto_encaminhamentos,documentos.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-07, DEC-REQ-10`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-029 — Emitir ficha consolidada por colaborador

**Descrição:** Gerar ficha consolidada e auditável com retiradas, CAs, datas, identificação do recebedor, meios de comprovação e referências de integridade.

**Objetivo do usuário:** Disponibilizar comprovante histórico unificado.

**Atores afetados:** SMS

**Fonte:** Q-01; A-01 §7. **Evidência indicada:** `/documentos; documentos_epi_emitidos`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Código reportado; PDF via impressão no navegador, sem homologação completa.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Colaborador e entregas elegíveis; permissão SMS.

**Pós-condições:** Documento emitido com protocolo verificável.

**Critérios de aceite candidatos:**
- Ficha contém dados das retiradas válidas no período e preserva referências de origem.
- Documento não incorpora aceite invalidado como válido e não expõe dados biométricos desnecessários.

**Relacionamentos:** RN-018, RN-027; RP-013; RD-014; RX-011; TST-029. **Telas:** `/documentos, /documentos/emitidos/$documentoId`. **Entidades:** documentos_epi_emitidos,documento_epi_aceites.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-030 — Auditar aceites, substituições e integridade

**Descrição:** Permitir ao SMS consultar eventos, evidências, invalidações e substituições, com autoria, datas e justificativas, sem edição retroativa indevida.

**Objetivo do usuário:** Investigar conformidade e exceções.

**Atores afetados:** SMS

**Fonte:** Q-01; A-01 §§5,7. **Evidência indicada:** `/auditoria; /auditoria/$aceiteId; /substituicao/$aceiteId`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Reportado implementado; limite 500 e testes não realizados.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Perfil SMS autorizado e registro existente.

**Pós-condições:** Dossiê consistente e trilha verificável.

**Critérios de aceite candidatos:**
- Invalidar aceite não apaga as evidências originais; nova retirada registra a relação substitutiva.
- Listagem ultrapassa o limite inicial sem omitir registros silenciosamente.

**Relacionamentos:** RN-027; RP-009; RD-007, RD-014; RX-006; TST-030. **Telas:** `/auditoria, /auditoria/$aceiteId, /substituicao/$aceiteId`. **Entidades:** aceites_epi,aceite_invalidacoes,eventos_aceite.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-031 — Verificar documento por protocolo público

**Descrição:** Permitir verificação pública técnica da autenticidade/protocolo de documento, sem divulgar ficha completa nem dados pessoais sensíveis.

**Objetivo do usuário:** Conferir a validade de uma evidência.

**Atores afetados:** Portador do protocolo; serviço público

**Fonte:** Q-01; A-01 §5. **Evidência indicada:** `/verificar-documento/$protocolo`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Rota pública reportada; análise profunda de exposição pendente.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Protocolo recebido e formato válido.

**Pós-condições:** Retorno limitado a resultado de integridade/autenticidade autorizado.

**Critérios de aceite candidatos:**
- Protocolo inexistente ou inválido não revela pessoa, obra, custo ou dado biométrico.
- Resultado distingue verificado, inválido e indisponível sem fornecer URL de documento privado.

**Relacionamentos:** RN-027, RN-028; RP-014; RD-014; RX-012; TST-031. **Telas:** `/verificar-documento/$protocolo`. **Entidades:** documentos_epi_emitidos,eventos_documento.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-032 — Importar colaboradores sob controle

**Descrição:** Permitir ao SMS importar cadastros quando autorizado, reportando validações, duplicidades e eventuais gravações parciais de forma transparente.

**Objetivo do usuário:** Atualizar dados sem mascarar erros.

**Atores afetados:** SMS

**Fonte:** Q-01; A-01 §12. **Evidência indicada:** `admin.tsx importação em chamadas separadas; R.E. numérico`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Implementado reportado; atomicidade e regra de R.E. pendentes.

**Prioridade:** `Should`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Arquivo de origem autorizado e formato esperado.

**Pós-condições:** Importação rastreável com resumo de aceitos, recusados e pendências.

**Critérios de aceite candidatos:**
- Falha na metade da importação não é apresentada como sucesso integral.
- Formato de R.E. e preservação de dado original seguem contrato validado com RH.

**Relacionamentos:** RN-020; RP-010; RD-002; RX-013; TST-032. **Telas:** `/admin`. **Entidades:** colaboradores,obras.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-08`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-033 — Exibir status de conectividade e pendências

**Descrição:** Informar online/offline, dados disponíveis, ações proibidas e solicitações ainda não enviadas; proteger dados locais por usuário e expiração de sessão.

**Objetivo do usuário:** Entender o que pode ser feito sem rede.

**Atores afetados:** TST, Almoxarife

**Fonte:** Q-01; A-01 §§8–9,16. **Evidência indicada:** `offline-status; IndexedDB/localStorage; TTL 24h`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Existência reportada; segurança, retenção e sincronização não testadas.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI + Engenharia.

**Pré-condições:** Aplicação carregada, cache local quando existente.

**Pós-condições:** Estado da conexão e ações permitidas comunicados com precisão.

**Critérios de aceite candidatos:**
- Offline não aparece como condição de “salvo no servidor” para solicitação enfileirada localmente.
- Ao trocar de usuário, dados de cache alheio não ficam acessíveis pela aplicação.

**Relacionamentos:** RN-016, RN-029; RP-015; RX-008; RD-015; TST-033. **Telas:** `/solicitacoes, /retiradas`. **Entidades:** preparacoes_offline.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-12`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-034 — Consultar dados com paginação completa

**Descrição:** Permitir filtrar, ordenar e paginar solicitações, retiradas, auditoria e documentos em toda a coleção autorizada, sem truncamento fixo não explicado.

**Objetivo do usuário:** Localizar registros antigos e obter números confiáveis.

**Atores afetados:** TST, Almoxarife, SMS, Gestor conforme recurso

**Fonte:** A-01 §§5,15,18. **Evidência indicada:** `Limites 500 e leitura parcial encontrados`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** GAP confirmado pelo relato; depende de APIs/RPC com paginação.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI (condicional) + Engenharia.

**Pré-condições:** Serviço de consulta acessível e perfil autorizado.

**Pós-condições:** Resultados completos no recorte, com total/continuação e mensagens distintas para erro.

**Critérios de aceite candidatos:**
- Um registro além do item 500 é encontrado por filtro ou paginação autorizada.
- Erro de consulta não vira zero ou “nenhum registro encontrado” falso.

**Relacionamentos:** RN-030; RP-002; RX-003, RX-006; RNF-004; TST-034. **Telas:** `/solicitacoes,/retiradas,/auditoria,/dashboard`. **Entidades:** solicitacoes_epi,retiradas,aceites_epi.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-035 — Apresentar falhas operacionais diferenciadas

**Descrição:** Distinguir carregamento, vazio, erro, proibição, offline e registro não encontrado nos fluxos relevantes, oferecendo recuperação segura.

**Objetivo do usuário:** Tomar decisões a partir de dados confiáveis.

**Atores afetados:** Todos os usuários

**Fonte:** A-01 §§5,15,18; D-01. **Evidência indicada:** `dashboard.tsx estados zerados; telas com error ausente`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Parcial relatado; correção UI priorizada.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Lovable UI.

**Pré-condições:** Interface em operação e APIs de leitura disponíveis.

**Pós-condições:** Feedback condizente com o estado real.

**Critérios de aceite candidatos:**
- Falha ao carregar dashboard informa indisponibilidade em vez de zeros apresentados como valores reais.
- Erro de detalhe não é exibido como objeto inexistente; tentativa novamente é possível quando pertinente.

**Relacionamentos:** RN-030; RP-002; RX-003, RX-004; TST-035. **Telas:** `Todas as rotas autenticadas`. **Entidades:** não se aplica.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-036 — Preservar integridade na exportação e transição

**Descrição:** Permitir exportação do código e planejamento de migração sem perda de regras de acesso, funções, anexos, dados históricos e integrações existentes.

**Objetivo do usuário:** Evoluir fora do Lovable mantendo continuidade.

**Atores afetados:** TI/Equipe de engenharia

**Fonte:** E-01; A-01 §§10,16. **Evidência indicada:** `src/ raiz; supabase/migrations; supabase/functions`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Planejado; sem exportação ainda.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Transição pós-Lovable.

**Pré-condições:** Inventário e decisão arquitetural aprovados.

**Pós-condições:** Artefatos exportados e planos verificáveis, sem migração silenciosa.

**Critérios de aceite candidatos:**
- Exportação lista explicitamente dependências SQL/RLS/Edge/Auth/Storage e funções externas.
- Nenhuma mudança visual no Lovable modifica regras SQL ou schema sem autorização e revisão.

**Relacionamentos:** RN-031; RO-001, RO-002; RNF-016; TST-036. **Telas:** `Todas`. **Entidades:** metadados e configurações existentes.

**Bloqueio/decisão antes da implementação de regra:** `DEC-REQ-13`.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

#### RF-037 — Produzir rastreabilidade técnica e operacional

**Descrição:** Registrar eventos relevantes de solicitação, atendimento, entrega, integração, documentos e Vale com autoria/resultado e proteção contra alteração indevida.

**Objetivo do usuário:** Investigar incidentes e prestar contas.

**Atores afetados:** SMS, TI/segurança sob autorização

**Fonte:** Q-01; A-01 §§12,14. **Evidência indicada:** `eventos do domínio; selos HMAC/SHA-256`.

**Confiança:** Alta como necessidade quando oriunda de Q-01; média como código reportado em A-01. **Status de evidência:** `DECLARADO / RELATADO_EM_AUDITORIA`, conforme origem. **Situação técnica:** Estruturas reportadas; análise independente de completude não executada.

**Prioridade:** `Must`. **Estado documental:** `Draft`. **Etapa:** Engenharia.

**Pré-condições:** Operação realizada em sistema.

**Pós-condições:** Trilha preserva vínculo e não expõe segredos ou biometria bruta.

**Critérios de aceite candidatos:**
- Transição relevante tem identificador correlacionável, data, ator e desfecho.
- Falha de integração não é silenciosa e pode ser investigada sem acesso a segredo.

**Relacionamentos:** RN-027, RN-032; RP-009; RD-014; RNF-009; TST-037. **Telas:** `/auditoria`. **Entidades:** solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos.

**Nota de contratos:** operações descritas são capacidades lógicas; API final e testes serão detalhados na especificação técnica/qualidade. A presença de função reportada não comprova sua homologação.

### 6.3 Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito | Métrica | Alvo / condição | Validação | Fase |
| --- | --- | --- | --- | --- | --- | --- |
| RNF-001 | Segurança | Negativa de acesso por perfil | Cenários negativos por papel/obra | 100% das tentativas indevidas do plano de testes negadas. | Teste de integração/RLS e acesso direto. | Engenharia |
| RNF-002 | Segurança | Sigilo financeiro | Casos de acesso indevido | 0 campos de custo vazados para TST/Almoxarife. | Inspecionar payload/exports e endpoints. | Engenharia |
| RNF-003 | Segurança | Não reutilização biométrica | Testes de replay | 100% dos replays/expirados rejeitados no plano. | Testes de integração e concorrência. | Engenharia |
| RNF-004 | Desempenho/Completude | Paginação íntegra | Consulta de base >500 | Registros posteriores ao 500 acessíveis e indicadores sem truncamento. | Teste carga e filtros. | Lovable UI + Engenharia |
| RNF-005 | Usabilidade | Feedback de consulta | Cenários por tela crítica | Todos os estados críticos com tratamento explícito. | Testes de interface e falhas simuladas. | Lovable UI |
| RNF-006 | Responsividade | Responsividade de operação | Matriz de resoluções aprovada | Sem perda de ação principal/rolagem horizontal não gerida. | Testes visuais autenticados. | Lovable UI |
| RNF-007 | Acessibilidade | Acessibilidade funcional | Checklist WCAG 2.2 AA, como meta proposta | Sem falha crítica nos fluxos prioritários; meta sujeita a aprovação. | Auditoria semiautomática e manual. | Lovable UI |
| RNF-008 | Resiliência | Idempotência transacional | Cenários de repetição/retry | 0 duplicações indevidas nos cenários aprovados. | Teste concorrente/retentativa. | Engenharia |
| RNF-009 | Observabilidade | Auditoria investigável | Cobertura dos eventos críticos | Eventos críticos do plano possuem log rastreável. | Cenários e inspeção de logs. | Engenharia |
| RNF-010 | Privacidade | Proteção de biometria | Verificação de exposição | 0 exposições indevidas nas verificações; política formal pendente. | Análise de fluxo de dados e revisão jurídica. | Engenharia |
| RNF-011 | Segurança | Segurança do armazenamento | Casos de upload/download | 0 downloads anônimos indevidos; recusa arquivos proibidos. | Testes de storage e URLs. | Engenharia |
| RNF-012 | Resiliência | Recuperação em conectividade instável | Cenários com perda/reconexão | 0 conclusões digitais sem backend; pendências identificadas. | Teste de conectividade. | Engenharia |
| RNF-013 | Integridade | Histórico temporal estável | Casos de atualização posterior | 0 alterações retroativas silenciosas nos cenários. | Testes por versionamento. | Engenharia |
| RNF-014 | Resiliência | Confiabilidade de integração | Pendências/erros por integração | 100% das falhas de lote de teste registradas/conciliáveis. | Teste de integração e retry. | Engenharia |
| RNF-015 | Observabilidade | Estado de e-mail honesto | Cenários de provedor | Estado nunca sinaliza “entregue” só por HTTP 2xx de envio. | Simulação de retorno, rejeição e bounce. | Engenharia |
| RNF-016 | Manutenibilidade | Reprodutibilidade de build | Build limpo | Build em ambiente limpo documentado concluído. | Build automatizado e diff de lockfiles. | Engenharia |
| RNF-017 | Disponibilidade | Restauração demonstrável | Ensaio de restore | Restore íntegro demonstrado em ambiente isolado antes da produção. | Simulado de recuperação. | Engenharia |
| RNF-018 | Segurança | Segurança de funções privilegiadas | Testes de privilégios | 100% das chamadas não autorizadas negadas. | Inspeção de grants e teste de acessos. | Engenharia |
| RNF-019 | Desempenho | Disponibilidade e latência de operação | Baseline medido | REQUER_DECISAO; nenhuma meta numérica inventada. | Instrumentação/piloto. | Engenharia |
| RNF-020 | Compatibilidade | Compatibilidade navegador/dispositivo | Matriz de dispositivos | Matriz assinada e testes aprovados. | Teste em hardware real. | Lovable UI + Engenharia |
| RNF-021 | Qualidade | Qualidade automatizada | Execução da suíte | Todas as rotas críticas definidas no plano com testes de regressão aprovados. | CI e testes unitários/integração/E2E. | Engenharia |
| RNF-022 | Integridade | Segurança documental | Casos de falsificação/invalidação | 100% dos artefatos adulterados em casos de teste detectados. | Teste de integridade e uso do verificador. | Engenharia |
| RNF-023 | Governança | Rastreabilidade de mudança Lovable | Diff por lote | Toda mudança registrada e revisada; 0 mudanças não autorizadas nas áreas bloqueadas. | Relatório de diff e smoke tests. | Lovable UI |

**Detalhamento das condições mensuráveis:**
- **RNF-001 — Negativa de acesso por perfil:** Autorizar recursos no backend/RLS por papel e obra. **Métrica:** Cenários negativos por papel/obra. **Alvo:** 100% das tentativas indevidas do plano de testes negadas.. **Validação:** Teste de integração/RLS e acesso direto.. **Etapa:** Engenharia. 
- **RNF-002 — Sigilo financeiro:** Segregar custo nas respostas e documentos por papel. **Métrica:** Casos de acesso indevido. **Alvo:** 0 campos de custo vazados para TST/Almoxarife.. **Validação:** Inspecionar payload/exports e endpoints.. **Etapa:** Engenharia. 
- **RNF-003 — Não reutilização biométrica:** Vincular prova a retirada e impedir reutilização/expiração. **Métrica:** Testes de replay. **Alvo:** 100% dos replays/expirados rejeitados no plano.. **Validação:** Testes de integração e concorrência.. **Etapa:** Engenharia. 
- **RNF-004 — Paginação íntegra:** Consultar registros sem limite fixo opaco. **Métrica:** Consulta de base >500. **Alvo:** Registros posteriores ao 500 acessíveis e indicadores sem truncamento.. **Validação:** Teste carga e filtros.. **Etapa:** Lovable UI + Engenharia. 
- **RNF-005 — Feedback de consulta:** Distinguir vazio, erro, 403 e ausência. **Métrica:** Cenários por tela crítica. **Alvo:** Todos os estados críticos com tratamento explícito.. **Validação:** Testes de interface e falhas simuladas.. **Etapa:** Lovable UI. 
- **RNF-006 — Responsividade de operação:** Permitir uso de listas, formulários e modais em desktop, tablet e smartphone. **Métrica:** Matriz de resoluções aprovada. **Alvo:** Sem perda de ação principal/rolagem horizontal não gerida.. **Validação:** Testes visuais autenticados.. **Etapa:** Lovable UI. 
- **RNF-007 — Acessibilidade funcional:** Foco visível, teclado, rótulos, contraste e feedback compatível com leitores. **Métrica:** Checklist WCAG 2.2 AA, como meta proposta. **Alvo:** Sem falha crítica nos fluxos prioritários; meta sujeita a aprovação.. **Validação:** Auditoria semiautomática e manual.. **Etapa:** Lovable UI. 
- **RNF-008 — Idempotência transacional:** Prevenir duplicidade em criação, retirada, envio e ingestão. **Métrica:** Cenários de repetição/retry. **Alvo:** 0 duplicações indevidas nos cenários aprovados.. **Validação:** Teste concorrente/retentativa.. **Etapa:** Engenharia. 
- **RNF-009 — Auditoria investigável:** Registrar quem, quando, que objeto e resultado. **Métrica:** Cobertura dos eventos críticos. **Alvo:** Eventos críticos do plano possuem log rastreável.. **Validação:** Cenários e inspeção de logs.. **Etapa:** Engenharia. 
- **RNF-010 — Proteção de biometria:** Não expor imagem, template ou segredo em logs, navegador e evidência pública; retenção requer decisão jurídica. **Métrica:** Verificação de exposição. **Alvo:** 0 exposições indevidas nas verificações; política formal pendente.. **Validação:** Análise de fluxo de dados e revisão jurídica.. **Etapa:** Engenharia. **Decisão:** DEC-REQ-10.
- **RNF-011 — Segurança do armazenamento:** Buckets privados, autorização e restrição de MIME/tamanho conforme artefato. **Métrica:** Casos de upload/download. **Alvo:** 0 downloads anônimos indevidos; recusa arquivos proibidos.. **Validação:** Testes de storage e URLs.. **Etapa:** Engenharia. 
- **RNF-012 — Recuperação em conectividade instável:** Offline não promete confirmação e oferece contingência. **Métrica:** Cenários com perda/reconexão. **Alvo:** 0 conclusões digitais sem backend; pendências identificadas.. **Validação:** Teste de conectividade.. **Etapa:** Engenharia. 
- **RNF-013 — Histórico temporal estável:** Eventos/custos/CA/regras históricos preservados. **Métrica:** Casos de atualização posterior. **Alvo:** 0 alterações retroativas silenciosas nos cenários.. **Validação:** Testes por versionamento.. **Etapa:** Engenharia. **Decisão:** DEC-REQ-03, DEC-REQ-05.
- **RNF-014 — Confiabilidade de integração:** Sincronizações rastreáveis e reprocessáveis. **Métrica:** Pendências/erros por integração. **Alvo:** 100% das falhas de lote de teste registradas/conciliáveis.. **Validação:** Teste de integração e retry.. **Etapa:** Engenharia. 
- **RNF-015 — Estado de e-mail honesto:** Separar emissão, aceitação API e entrega/bounce quando evento disponível. **Métrica:** Cenários de provedor. **Alvo:** Estado nunca sinaliza “entregue” só por HTTP 2xx de envio.. **Validação:** Simulação de retorno, rejeição e bounce.. **Etapa:** Engenharia. 
- **RNF-016 — Reprodutibilidade de build:** Exportar app com dependências e build reproduzível. **Métrica:** Build limpo. **Alvo:** Build em ambiente limpo documentado concluído.. **Validação:** Build automatizado e diff de lockfiles.. **Etapa:** Engenharia. 
- **RNF-017 — Restauração demonstrável:** Preservar SQL, Storage, Auth, objetos e trilha em plano de recuperação. **Métrica:** Ensaio de restore. **Alvo:** Restore íntegro demonstrado em ambiente isolado antes da produção.. **Validação:** Simulado de recuperação.. **Etapa:** Engenharia. **Decisão:** DEC-REQ-13.
- **RNF-018 — Segurança de funções privilegiadas:** Não expor RPC administrativa, bootstrap nem funções sincronizadoras a usuários normais. **Métrica:** Testes de privilégios. **Alvo:** 100% das chamadas não autorizadas negadas.. **Validação:** Inspeção de grants e teste de acessos.. **Etapa:** Engenharia. 
- **RNF-019 — Disponibilidade e latência de operação:** Metas de disponibilidade, consultas, biometria e envios a definir por medição de campo. **Métrica:** Baseline medido. **Alvo:** REQUER_DECISAO; nenhuma meta numérica inventada.. **Validação:** Instrumentação/piloto.. **Etapa:** Engenharia. **Decisão:** DEC-REQ-14.
- **RNF-020 — Compatibilidade navegador/dispositivo:** Homologar navegadores, câmeras, impressão e sessões em equipamentos operacionais. **Métrica:** Matriz de dispositivos. **Alvo:** Matriz assinada e testes aprovados.. **Validação:** Teste em hardware real.. **Etapa:** Lovable UI + Engenharia. 
- **RNF-021 — Qualidade automatizada:** Cobrir regras críticas no backend e jornadas de ponta a ponta conforme plano formal. **Métrica:** Execução da suíte. **Alvo:** Todas as rotas críticas definidas no plano com testes de regressão aprovados.. **Validação:** CI e testes unitários/integração/E2E.. **Etapa:** Engenharia. 
- **RNF-022 — Segurança documental:** Verificar integridade dos PDFs, hashes e protocolo sem exposição de conteúdo sensível. **Métrica:** Casos de falsificação/invalidação. **Alvo:** 100% dos artefatos adulterados em casos de teste detectados.. **Validação:** Teste de integridade e uso do verificador.. **Etapa:** Engenharia. 
- **RNF-023 — Rastreabilidade de mudança Lovable:** Distinguir correção visual de alteração em backend, migrations ou dependências. **Métrica:** Diff por lote. **Alvo:** Toda mudança registrada e revisada; 0 mudanças não autorizadas nas áreas bloqueadas.. **Validação:** Relatório de diff e smoke tests.. **Etapa:** Lovable UI. 

### 6.4 Requisitos de Experiência, Interface e Design System (RX)

| ID | Nome | Comportamento esperado | Dispositivos | Estados | Componentes | RF relacionado |
| --- | --- | --- | --- | --- | --- | --- |
| RX-001 | Login seguro | Erro autenticatório e ausência de perfil visíveis sem fallback de privilégio. | Desktop/Mobile | loading,error,forbidden,success | Form,Alert,Button | RF-001 |
| RX-002 | Solicitação com múltiplos itens | Seleção clara de colaborador/obra/EPI, quantidades, motivo, periodicidade e revisão antes do envio. | Desktop/Tablet/Mobile | loading,validation_error,success,offline | Form,Select,DataTable,Alert | RF-003,RF-010 |
| RX-003 | Consultas não ambíguas | Separar lista vazia, erro, proibição e indisponibilidade por tela. | Todos | loading,empty,error,forbidden,offline | EmptyState,ErrorState,Retry | RF-004,RF-035 |
| RX-004 | Devolução/estoque | Estados de pedido, justificativas e ações de retomada contextualizadas. | Todos | pending,waiting,returned,success | StatusBadge,Dialog,Timeline | RF-007,RF-008 |
| RX-005 | Periodicidade explicável | Mostrar regra, severidade e motivo de antecipação sem sinalizar aprovação tácita. | Todos | warning,info,validation_error | Badge,Tooltip,InlineHelp | RF-010,RF-011 |
| RX-006 | Busca e paginação | Filtros e contagem com dados completos e sem truncamento oculto. | Todos | loading,empty,error,loaded | Filters,DataTable,Pagination | RF-004,RF-017,RF-034 |
| RX-007 | Biometria transparente | Separar demonstração, cadastro, verificação, aprovado, negado e motor indisponível. | Desktop/Tablet | loading,denied,expired,success,error | CameraPanel,StatusBadge,Dialog | RF-012,RF-013,RF-014 |
| RX-008 | Operação offline honesta | Avisar o que está local, em fila, sincronizado ou proibido; sem aceite digital offline. | Desktop/Tablet/Mobile | offline,queued,reconnecting,forbidden | OfflineStatus,Banner,QueueBadge | RF-015,RF-033 |
| RX-009 | Contingência física | Identificar entrega física, exigir anexo e informar responsabilidade de conferir assinatura. | Desktop/Tablet | validation_error,uploading,success,error | FileUpload,Form,Confirmation | RF-016 |
| RX-010 | Dashboard confiável | Identificar obra, período, origem e dados faltantes; não exibir zeros enganadores. | Desktop/Tablet/Mobile | loading,empty,error,partial | DashboardCards,Chart,Filters | RF-024,RF-025 |
| RX-011 | Documentos e impressão | Aplicar hierarquia visual consistente e impressão A4 íntegra com protocolos. | Desktop/Mobile leitura | loading,preview,print,error | DocumentPreview,PrintActions | RF-029 |
| RX-012 | Verificação pública mínima | Página acessível de resultado com dados minimizados e estados distintos. | Desktop/Mobile | checking,valid,invalid,error | VerificationResult,Alert | RF-031 |
| RX-013 | Importação assistida | Resumo claro de aceitos, rejeitados, pendentes e erros parciais. | Desktop | uploading,partial,success,error | Upload,Progress,Report | RF-032 |
| RX-014 | Navegação por papel | Menus e rotas coerentes com perfil, com negativa clara em acesso manual. | Desktop/Tablet/Mobile | allowed,forbidden | AppLayout,Nav,Guard | RF-002 |
| RX-015 | Confirmações não duplicadas | Ação em processamento tem bloqueio visível e resultado idempotente. | Todos | pending,success,error | Button,Dialog,Toast | RF-003,RF-014,RF-027 |
| RX-016 | Design MCM consistente | Unificar tokens de cor, raio, tipografia, contraste e impressão sem mudar significado dos dados. | Todos | default,hover,focus,disabled | DesignTokens,Button,Card,Table | RF-035 |
| RX-017 | Linguagem operacional correta | Evitar prometer assinatura digital/offline como alternativa à biometria válida. | Todos | info,error,success | Copy,Alert,HelpText | RF-013,RF-015 |
| RX-018 | Acessibilidade e movimento contido | Foco/teclado/feedback textual e animação reduzida para processos críticos. | Todos | focus,reduced_motion | FocusRing,Progress,StatusText | RF-001,RF-034 |

**Regras de tela transversais:** cada rota autenticada deve ter finalidade, ações, dados, loading, empty, error, forbidden, offline (quando aplicável), sucesso, filtros, paginação, responsividade, foco visível e ações de recuperação. Menus por perfil são apoio de UX, não barreira de segurança.

| Tela / rota | Ação principal | Estado crítico / evidência | Responsabilidade de correção |
| --- | --- | --- | --- |
| / | Login | Perfil ausente/erro sem fallback perigoso (A-01 §9) | Frontend + regra de sessão sob Engenharia |
| /dashboard | Indicadores e decisões de Vale | Erro ≠ zero; obra autorizada; carga parcial (A-01 §15) | Lovable UI + API/Backend |
| /solicitacoes | Criar, corrigir, estoque, devolver | Fila offline, estados, validações e lista >500 (A-01 §5) | Lovable UI + Engenharia |
| /retiradas | Consultar histórico | Filtro/paginação, erro ≠ vazio (A-01 §5) | Lovable UI + Engenharia |
| /retiradas/$retiradaId | Confirmar digitalmente | Demo ≠ real; negado/expirado/sem rede | Lovable UI + Engenharia |
| /auditoria | Auditar aceites | Busca completa e dados de origem | Lovable UI + Engenharia |
| /auditoria/$aceiteId | Ver dossiê | Integridade, invalidação e eventos | Lovable UI |
| /substituicao/$aceiteId | Substituir aceite | Confirmação, autoria e histórico | Lovable UI + Engenharia |
| /documentos | Gerar ficha | Validade da evidência, lotes e filtros | Lovable UI |
| /documentos/emitidos/$documentoId | Ler/imprimir | A4 multipágina, tipografia e protocolo | Lovable UI |
| /biometria | Administrar piloto e participantes | Evitar linguagem que confunda demo com serviço homologado | Lovable UI + Engenharia |
| /admin | Administração/importação | Autorização, relatórios parciais e validações | Lovable UI + Engenharia |
| /verificar-documento/$protocolo | Verificar documento público | Status sem PII/custos, aviso de erro correto | Lovable UI + Segurança |

### 6.5 Requisitos de Dados (RD)

| ID | Entidade / domínio | Campos críticos | Sensibilidade | Auditoria | Fonte | RF relacionados |
| --- | --- | --- | --- | --- | --- | --- |
| RD-001 | profiles e usuarios_obras | id,usuario,perfil,ativo,obra,origem_acesso,vigencia | Pessoal/interno | Sim | A-01 §12 | RF-001,RF-002,RF-019,RF-020 |
| RD-002 | colaboradores | R.E.,nome,obra,funcao,situacao,foto_referencia_se_autorizada | Pessoal/sensível conforme atributo | Sim | Q-01; A-01 §12 | RF-003,RF-020,RF-032 |
| RD-003 | solicitacoes_epi | id,numero,obra,colaborador,status,client_token,autor,data | Interno/pessoal | Sim | A-01 §12 | RF-003,RF-004,RF-005 |
| RD-004 | solicitacao_epi_itens e eventos | codigo,quantidade,motivo,versao,autor,data,transicao | Interno | Sim | A-01 §12 | RF-005,RF-008 |
| RD-005 | retiradas e retirada_itens | solicitacao_id unico,obra,colaborador,itens,CA,data,responsavel,origem | Pessoal/interno | Sim | A-01 §12 | RF-006,RF-014,RF-017,RF-018 |
| RD-006 | epi_periodicidades/retirada_item_controle | epi,severidade,regra,vigencia,classificacao,data-base | Interno | Sim | A-01 §12 | RF-010,RF-011,RF-018 |
| RD-007 | aceites_epi/eventos/invalidacoes | retirada_id unico,verificacao_id,data,resultado,invalidacao,substituicao | Pessoal/sensível por vínculo | Sim | A-01 §12 | RF-014,RF-029,RF-030 |
| RD-008 | biometria_cadastros/verificacoes/vinculos | provedor,id_transacao,status,prova_vida,validade,retirada_id | Sensível | Sim com minimização | A-01 §12 | RF-012,RF-013,RF-014 |
| RD-009 | contingencia_documentos | retirada,data_real,autor,path,hash_checado,evidencia | Pessoal/sensível | Sim | A-01 §12 | RF-015,RF-016 |
| RD-010 | retirada_item_custos | retirada_item,valor_unitario,total,referencia_sigob,data_origem,versao_correcao | Financeiro/confidencial | Sim | A-01 §12 | RF-018,RF-022,RF-024 |
| RD-011 | catalogo_epi_sigob | codigo,descricao,CA,unidade,atualizado_em,origem | Interno | Sim para alterações | A-01 §12 | RF-003,RF-021,RF-023 |
| RD-012 | historico de lotacao/funcao | colaborador,obra,funcao,data_inicio,data_fim,origem | Pessoal/interno | Sim | Derivado de Q-01 e risco A-01 | RF-018,RF-025 |
| RD-013 | vales_desconto e itens | pedido,retirada,motivo_perda,valor,estado,obra,decisor,decisao | Pessoal/financeiro | Sim | A-01 §12 | RF-026,RF-027 |
| RD-014 | vale_desconto_eventos/encaminhamentos | vale,destinatario,protocolo,estado_envio,entrega,bounce,erro | Pessoal/financeiro | Sim | A-01 §12 | RF-027,RF-028 |
| RD-015 | documentos_epi_emitidos e relacionamentos | protocolo,emissor,itens,aceites,hash,versao,estado | Pessoal/sensível | Sim | A-01 §12 | RF-029,RF-030,RF-031 |
| RD-016 | preparacoes_offline e armazenamento local | user_id,obra,versao,snapshot,pendencias,expiracao | Pessoal/interno | Sim em operações centralizadas | A-01 §§9,12 | RF-015,RF-033 |
| RD-017 | logs e rastreabilidade de integração | correlation_id,origem,data,evento,resultado,erro_reduzido | Interno/confidencial | Sim | Derivado de Q-01 e A-01 | RF-020,RF-023,RF-028,RF-037 |

**Integridade e retenção:** os campos são **mínimos conceituais**, não proposta de migration. A tabela de histórico temporal de obra/função pode não existir; sua necessidade decorre do risco histórico relatado, e precisa de decisão. Prazos de retenção não foram fornecidos e **não devem ser inventados**; todos os itens exigem revisão de governança e privacidade.

| ID | Política de retenção / pendência |
| --- | --- |
| RD-001 | REQUER_DECISAO |
| RD-002 | REQUER_DECISAO |
| RD-003 | REQUER_DECISAO |
| RD-004 | REQUER_DECISAO |
| RD-005 | REQUER_DECISAO |
| RD-006 | REQUER_DECISAO |
| RD-007 | REQUER_DECISAO |
| RD-008 | REQUER_DECISAO |
| RD-009 | REQUER_DECISAO |
| RD-010 | REQUER_DECISAO |
| RD-011 | REQUER_DECISAO |
| RD-012 | REQUER_DECISAO — estrutura ainda não confirmada |
| RD-013 | REQUER_DECISAO |
| RD-014 | REQUER_DECISAO |
| RD-015 | REQUER_DECISAO |
| RD-016 | REQUER_DECISAO |
| RD-017 | REQUER_DECISAO |

### 6.6 Regras de Negócio (RN)

| ID | Regra | Objetivo | RFs | Como validar | Decisão |
| --- | --- | --- | --- | --- | --- |
| RN-001 | Perfil ausente, suspenso ou inconsistente deve resultar em acesso mínimo/negativa, nunca na concessão de papel operacional por fallback. | Impedir elevação de privilégio em contexto de erro. | RF-001, RF-002 | Negativa de login/rota e teste de sessão offline. | DEC-REQ-02 |
| RN-002 | Permissões por papel e obra são verificadas em servidor/RLS; esconder botão ou menu não é autorização. | Proteger dados e ações. | RF-002, RF-017, RF-024 | Testes de acesso direto por perfil/obra. | — |
| RN-003 | Sincronizações podem substituir vínculos de origem Apdata, preservando os concedidos manualmente com origem, justificativa e autorização SMS. | Respeitar transferências sem perder exceções. | RF-002, RF-019, RF-020 | Sincronizar transferência e testar origem MANUAL. | — |
| RN-004 | Uma solicitação pode conter vários EPIs mas dá origem a, no máximo, uma retirada e um aceite referente a essa retirada, com tratamento de tentativas concorrentes. | Evitar duplicidade de entregas. | RF-003, RF-006, RF-014 | Teste concorrente e constraints. | — |
| RN-005 | Criar pedido exige colaborador, obra e itens elegíveis; repetição do mesmo token não cria pedido duplicado. | Consistência de pedidos. | RF-003 | Validações frontend/backend e repetição. | — |
| RN-006 | Devolução/reenviar mantém ID e número, guardando motivo, autoria e conteúdo anterior/novo para auditoria. | Rastreabilidade do retrabalho. | RF-004, RF-005, RF-008 | Cenários de edição e revisão histórica. | — |
| RN-007 | Transições só são aceitas para estado de origem, destino e perfil permitidos; confirmação não pode ocorrer prematuramente. | Integridade transacional. | RF-006, RF-014 | Tabela de transições e tentativas inválidas. | — |
| RN-008 | Falta de item leva à espera e eventual retomada; não causa cancelamento automático. | Não perder pedidos válidos. | RF-007 | Transições e histórico. | — |
| RN-009 | Cancelamento depende de papel/estado permitidos e mantém registro; regras exatas de cancelamento serão aprovadas. | Não apagar evidência. | RF-009 | Casos de borda por estado. | DEC-REQ-11 |
| RN-010 | Critério de substituição depende de código EPI, severidade da obra, data base e regra vigente. | Prevenir classificação arbitrária. | RF-010, RF-011 | Casos por severidade. | — |
| RN-011 | Mudanças de regra não reescrevem silenciosamente conclusões históricas; retificações exigem trilha e política aprovada. | Preservar indicadores. | RF-010, RF-011, RF-018 | Alterar periodicidade após entrega. | DEC-REQ-03 |
| RN-012 | Sem foto adequada no Apdata, permitir cadastro presencial autorizado, sob controles de proteção de dados. | Continuar operação sem fonte fotográfica. | RF-012 | Teste de ausência de foto e recusa. | — |
| RN-013 | Resultado demo ou prova de vida experimental não deve ser aceito como autenticação produtiva sem homologação. | Mitigar falso aceite. | RF-012, RF-013 | Teste demo/forgery e motor indisponível. | DEC-REQ-10 |
| RN-014 | Aceite digital exige verificação aprovada, fresca, não reutilizada e vinculada especificamente à retirada. | Vincular pessoa ao ato de entrega. | RF-013, RF-014 | Reuso, expiração, troca de ID. | — |
| RN-015 | Fluxos antigos não podem ser caminho alternativo não aprovado para criação de novo aceite/retirada digital. | Unificar regra biométrica. | RF-014, RF-015 | Inventário de RPCs legadas e testes de privilégios. | DEC-REQ-01 |
| RN-016 | Sem conectividade: preparação/solicitação conforme política e contingência física; nunca validação biométrica/retirada digital. | Evitar assinatura/aceite simulados. | RF-015, RF-016, RF-033 | Desconectar e tentar confirmar. | — |
| RN-017 | Regularização exige ficha física assinada, anexo e vínculo a data, colaborador, itens, obra e responsável; verificação humana do conteúdo. | Rastrear entrega fora do digital. | RF-016 | Upload ausente ou não conferido. | — |
| RN-018 | Custos e indicadores não são expostos a TST/Almoxarife por tela, API, RPC, exportação nem resposta com campos ocultos só por CSS. | Segregação financeira. | RF-017, RF-022, RF-024 | Testes negativos e payloads. | — |
| RN-019 | Retiradas concluídas, CA, custos, função/obra e evidências mantêm contexto de emissão; ajustes exigem retificação rastreável. | Auditoria confiável. | RF-018, RF-021, RF-022 | Mudança de cadastro/CA/custo após entrega. | DEC-REQ-05 |
| RN-020 | SMS gerencia acessos explícitos; sincronização não pode conceder privilégios superiores ao perfil declarado. | Reduzir acesso indevido. | RF-019, RF-020, RF-032 | Matriz de autorização e replay de sync. | — |
| RN-021 | Códigos, descrições e CA vêm do SIGOB; instante de entrega registra fotografia lógica dos valores. | Evidência do que foi entregue. | RF-021, RF-029 | Sincronização seguida de mudança de CA. | — |
| RN-022 | Movimentos são conciliados e custos associados a entregas efetivas, sem valor fictício e com política de correção. | Consistência operacional e financeira. | RF-022, RF-023, RF-024 | Reprocessar lote e corrigir custo. | DEC-REQ-05 |
| RN-023 | Indicadores históricos devem respeitar critério de obra/função vigente no período, conforme decisão de negócio. | Evitar mudanças em rankings passados. | RF-025 | Transferir colaborador entre obras. | DEC-REQ-06 |
| RN-024 | Etapas de geração, ciência, valorização e decisão do Vale não devem impedir entrega necessária do EPI, após aprovação do fluxo. | Priorizar segurança física. | RF-026, RF-027 | Teste do fluxo com Vale pendente. | DEC-REQ-07 |
| RN-025 | Somente Gestor da obra autorizada decide abono; SMS consulta e mantém atribuições documentais. | Segregar autoridade. | RF-027, RF-028 | Tentativas de decisão por SMS/outra obra. | — |
| RN-026 | Vale não abonado gera PDF/e-mail ao administrativo; a Central não aplica desconto em folha sem processo externo aprovado. | Não inferir legitimidade jurídica. | RF-028 | Teste de roteamento e ausência de débito. | — |
| RN-027 | Ficha inclui apenas aceites em condições válidas e mantém histórico de invalidações e substituições. | Evitar dossiês incorretos. | RF-029, RF-030 | Documento antes/depois de invalidação. | — |
| RN-028 | Resposta pública deve informar status de verificação sem dados pessoais, financeiros ou biométricos. | Reduzir exposição. | RF-031 | Teste de payload público. | — |
| RN-029 | Cache/offline respeita usuário, validade e política de proteção; status local não equivale à persistência central. | Evitar vazamento ou falso sucesso. | RF-033 | Trocar usuário/expirar sessão. | DEC-REQ-12 |
| RN-030 | Listagens paginam ou filtram no servidor e indicam completude, erros e total quando possível. | Confiabilidade da consulta. | RF-034, RF-035 | Teste com >500 registros. | — |
| RN-031 | Reorganização não elimina regras, autorizações, arquivos, auditoria e dados gerenciados; requer validação e plano específico. | Continuidade e segurança. | RF-036 | Inventário, build, replay isolado e restore. | DEC-REQ-13 |
| RN-032 | Transições e integrações têm logs e identificadores correlacionáveis sem armazenamento indevido de segredo/template biométrico. | Investigação e governança. | RF-037 | Verificar correlação e minimização. | — |

- **RN-001 — Sessão sem privilégio presumido.** Perfil ausente, suspenso ou inconsistente deve resultar em acesso mínimo/negativa, nunca na concessão de papel operacional por fallback. **Justificativa:** Impedir elevação de privilégio em contexto de erro. **Validação:** Negativa de login/rota e teste de sessão offline. **Pendente:** DEC-REQ-02.
- **RN-002 — RBAC e ABAC efetivos.** Permissões por papel e obra são verificadas em servidor/RLS; esconder botão ou menu não é autorização. **Justificativa:** Proteger dados e ações. **Validação:** Testes de acesso direto por perfil/obra. 
- **RN-003 — Vínculos Apdata versus manuais.** Sincronizações podem substituir vínculos de origem Apdata, preservando os concedidos manualmente com origem, justificativa e autorização SMS. **Justificativa:** Respeitar transferências sem perder exceções. **Validação:** Sincronizar transferência e testar origem MANUAL. 
- **RN-004 — Unicidade da transação de entrega.** Uma solicitação pode conter vários EPIs mas dá origem a, no máximo, uma retirada e um aceite referente a essa retirada, com tratamento de tentativas concorrentes. **Justificativa:** Evitar duplicidade de entregas. **Validação:** Teste concorrente e constraints. 
- **RN-005 — Itens válidos e tokens idempotentes.** Criar pedido exige colaborador, obra e itens elegíveis; repetição do mesmo token não cria pedido duplicado. **Justificativa:** Consistência de pedidos. **Validação:** Validações frontend/backend e repetição. 
- **RN-006 — Correção preserva trilha.** Devolução/reenviar mantém ID e número, guardando motivo, autoria e conteúdo anterior/novo para auditoria. **Justificativa:** Rastreabilidade do retrabalho. **Validação:** Cenários de edição e revisão histórica. 
- **RN-007 — Máquina de estados.** Transições só são aceitas para estado de origem, destino e perfil permitidos; confirmação não pode ocorrer prematuramente. **Justificativa:** Integridade transacional. **Validação:** Tabela de transições e tentativas inválidas. 
- **RN-008 — Estoque não cancela.** Falta de item leva à espera e eventual retomada; não causa cancelamento automático. **Justificativa:** Não perder pedidos válidos. **Validação:** Transições e histórico. 
- **RN-009 — Cancelamento formal.** Cancelamento depende de papel/estado permitidos e mantém registro; regras exatas de cancelamento serão aprovadas. **Justificativa:** Não apagar evidência. **Validação:** Casos de borda por estado. **Pendente:** DEC-REQ-11.
- **RN-010 — Periodicidade contextualizada.** Critério de substituição depende de código EPI, severidade da obra, data base e regra vigente. **Justificativa:** Prevenir classificação arbitrária. **Validação:** Casos por severidade. 
- **RN-011 — Historicidade das regras.** Mudanças de regra não reescrevem silenciosamente conclusões históricas; retificações exigem trilha e política aprovada. **Justificativa:** Preservar indicadores. **Validação:** Alterar periodicidade após entrega. **Pendente:** DEC-REQ-03.
- **RN-012 — Cadastro biométrico excepcional.** Sem foto adequada no Apdata, permitir cadastro presencial autorizado, sob controles de proteção de dados. **Justificativa:** Continuar operação sem fonte fotográfica. **Validação:** Teste de ausência de foto e recusa. 
- **RN-013 — Motor biométrico real e seguro.** Resultado demo ou prova de vida experimental não deve ser aceito como autenticação produtiva sem homologação. **Justificativa:** Mitigar falso aceite. **Validação:** Teste demo/forgery e motor indisponível. **Pendente:** DEC-REQ-10.
- **RN-014 — Prova biométrica por retirada.** Aceite digital exige verificação aprovada, fresca, não reutilizada e vinculada especificamente à retirada. **Justificativa:** Vincular pessoa ao ato de entrega. **Validação:** Reuso, expiração, troca de ID. 
- **RN-015 — Nenhuma nova assinatura digital legada.** Fluxos antigos não podem ser caminho alternativo não aprovado para criação de novo aceite/retirada digital. **Justificativa:** Unificar regra biométrica. **Validação:** Inventário de RPCs legadas e testes de privilégios. **Pendente:** DEC-REQ-01.
- **RN-016 — Offline não é aceite.** Sem conectividade: preparação/solicitação conforme política e contingência física; nunca validação biométrica/retirada digital. **Justificativa:** Evitar assinatura/aceite simulados. **Validação:** Desconectar e tentar confirmar. 
- **RN-017 — Comprovação de contingência.** Regularização exige ficha física assinada, anexo e vínculo a data, colaborador, itens, obra e responsável; verificação humana do conteúdo. **Justificativa:** Rastrear entrega fora do digital. **Validação:** Upload ausente ou não conferido. 
- **RN-018 — Ocultação financeira integral.** Custos e indicadores não são expostos a TST/Almoxarife por tela, API, RPC, exportação nem resposta com campos ocultos só por CSS. **Justificativa:** Segregação financeira. **Validação:** Testes negativos e payloads. 
- **RN-019 — Integridade histórica e correções.** Retiradas concluídas, CA, custos, função/obra e evidências mantêm contexto de emissão; ajustes exigem retificação rastreável. **Justificativa:** Auditoria confiável. **Validação:** Mudança de cadastro/CA/custo após entrega. **Pendente:** DEC-REQ-05.
- **RN-020 — Administração de acesso de origem.** SMS gerencia acessos explícitos; sincronização não pode conceder privilégios superiores ao perfil declarado. **Justificativa:** Reduzir acesso indevido. **Validação:** Matriz de autorização e replay de sync. 
- **RN-021 — Material e CA oficiais.** Códigos, descrições e CA vêm do SIGOB; instante de entrega registra fotografia lógica dos valores. **Justificativa:** Evidência do que foi entregue. **Validação:** Sincronização seguida de mudança de CA. 
- **RN-022 — Movimento e custo SIGOB rastreáveis.** Movimentos são conciliados e custos associados a entregas efetivas, sem valor fictício e com política de correção. **Justificativa:** Consistência operacional e financeira. **Validação:** Reprocessar lote e corrigir custo. **Pendente:** DEC-REQ-05.
- **RN-023 — Recorte temporal de comparações.** Indicadores históricos devem respeitar critério de obra/função vigente no período, conforme decisão de negócio. **Justificativa:** Evitar mudanças em rankings passados. **Validação:** Transferir colaborador entre obras. **Pendente:** DEC-REQ-06.
- **RN-024 — Vale sem retenção de EPI.** Etapas de geração, ciência, valorização e decisão do Vale não devem impedir entrega necessária do EPI, após aprovação do fluxo. **Justificativa:** Priorizar segurança física. **Validação:** Teste do fluxo com Vale pendente. **Pendente:** DEC-REQ-07.
- **RN-025 — Decisão apenas do Gestor.** Somente Gestor da obra autorizada decide abono; SMS consulta e mantém atribuições documentais. **Justificativa:** Segregar autoridade. **Validação:** Tentativas de decisão por SMS/outra obra. 
- **RN-026 — Encaminhamento sem débito automático.** Vale não abonado gera PDF/e-mail ao administrativo; a Central não aplica desconto em folha sem processo externo aprovado. **Justificativa:** Não inferir legitimidade jurídica. **Validação:** Teste de roteamento e ausência de débito. 
- **RN-027 — Documento consolidado com provas válidas.** Ficha inclui apenas aceites em condições válidas e mantém histórico de invalidações e substituições. **Justificativa:** Evitar dossiês incorretos. **Validação:** Documento antes/depois de invalidação. 
- **RN-028 — Verificação pública mínima.** Resposta pública deve informar status de verificação sem dados pessoais, financeiros ou biométricos. **Justificativa:** Reduzir exposição. **Validação:** Teste de payload público. 
- **RN-029 — Dados locais segmentados.** Cache/offline respeita usuário, validade e política de proteção; status local não equivale à persistência central. **Justificativa:** Evitar vazamento ou falso sucesso. **Validação:** Trocar usuário/expirar sessão. **Pendente:** DEC-REQ-12.
- **RN-030 — Sem truncamento silencioso.** Listagens paginam ou filtram no servidor e indicam completude, erros e total quando possível. **Justificativa:** Confiabilidade da consulta. **Validação:** Teste com >500 registros. 
- **RN-031 — Preservação durante exportação.** Reorganização não elimina regras, autorizações, arquivos, auditoria e dados gerenciados; requer validação e plano específico. **Justificativa:** Continuidade e segurança. **Validação:** Inventário, build, replay isolado e restore. **Pendente:** DEC-REQ-13.
- **RN-032 — Auditoria de eventos críticos.** Transições e integrações têm logs e identificadores correlacionáveis sem armazenamento indevido de segredo/template biométrico. **Justificativa:** Investigação e governança. **Validação:** Verificar correlação e minimização. 

### 6.7 Requisitos de Permissão e Controle de Acesso (RP)

| ID | Recurso | Ação | Papel autorizado | Condição | RFs |
| --- | --- | --- | --- | --- | --- |
| RP-001 | Sessão | login/read | TST, Almoxarife, SMS, Gestor | Ativo; perfil conferido no servidor. | RF-001,RF-002 |
| RP-002 | Recursos de obra | read/write autorizado | Operacionais e Gestor | Somente obras de vínculo válido, SMS com atribuição global conforme política. | RF-002,RF-017,RF-024 |
| RP-003 | Solicitações | create/update devolvida | TST, SMS | Obra autorizada, estado compatível. | RF-003,RF-005 |
| RP-004 | Histórico de solicitações/retiradas | read | TST, Almoxarife, SMS | Acesso operacional na obra; sem custo. | RF-004,RF-017 |
| RP-005 | Atendimento/estoque/devolução | create/update | Almoxarife | Obra de atendimento e estado elegível. | RF-006,RF-007,RF-008 |
| RP-006 | Cancelamento | cancel | REQUER_DECISAO: TST/SMS, conforme estado | Sem excluir registro concluído. | RF-009 |
| RP-007 | Biometria e entrega | enroll/verify/confirm | Almoxarife | Obra autorizada, online, prova real válida. | RF-012,RF-013,RF-014 |
| RP-008 | Contingência | register/upload | Almoxarife | Conexão restaurada, ficha assinada; dados da obra. | RF-016 |
| RP-009 | Auditoria/documentos | read/issue/invalidate | SMS | Auditoria de decisões e operações; sem acesso público ao dossiê. | RF-029,RF-030,RF-037 |
| RP-010 | Administração | manage/import | SMS | Permissão administrativa; eventos e exceções registrados. | RF-011,RF-019,RF-032 |
| RP-011 | Custos e indicadores | read | SMS, Gestor | Gestor apenas obras autorizadas; TST/Almoxarife negados inclusive por API. | RF-022,RF-024,RF-025 |
| RP-012 | Vales Desconto | decide/read | Gestor decide; SMS consulta | Gestor da obra; SMS não decide. | RF-026,RF-027,RF-028 |
| RP-013 | Emissão de documentos | issue/print | SMS | Apenas dados e aceites elegíveis. | RF-029 |
| RP-014 | Verificador público | verify | Público | Retorno mínimo sem dados pessoais/custo. | RF-031 |
| RP-015 | Sincronização corporativa | sync | Integrador de serviço | Credencial segregada; usuários comuns proibidos. | RF-020,RF-021,RF-022,RF-023 |
| RP-016 | Cache e fila locais | read/create local | Usuário da sessão | Isolamento por identidade; retenção e expiração aprovadas. | RF-015,RF-033 |

**Matriz resumida declarada pelo idealizador (Q-01):**
| Capacidade | TST | Almoxarife | SMS | Gestor |
| --- | --- | --- | --- | --- |
| Criar/corrigir solicitação | Sim | Não | Sim | Não |
| Atender/biometria/concluir | Não | Sim | Não | Não |
| Histórico operacional | Sim | Sim | Sim | Não |
| Custos/dashboard financeiro | Não | Não | Sim | Sim, obra autorizada |
| Fichas consolidadas/auditoria/admin | Não | Não | Sim | Não |
| Decidir Vale Desconto | Não | Não | Consulta | Sim, obra autorizada |

**Teste obrigatório:** consulta direta ao backend, exportações, funções RPC e alterações de parâmetros nunca podem ampliar o acesso além da matriz. O acesso manual a rotas não vinculadas a menu deve receber negativa funcional e de servidor.

### 6.8 Requisitos de Integração (RI)

| ID | Sistema | Objetivo | Direção | Autenticação | Falha esperada | RFs |
| --- | --- | --- | --- | --- | --- | --- |
| RI-001 | Apdata — colaboradores, Folhas, acessos, foto e administrativo | Fonte corporativa de RH e vinculação por obra. | Entrada | Contrato/credenciais corporativas REQUER_DECISAO | Não conceder acesso indevido; sinalizar lote inválido. | RF-019,RF-020,RF-028 |
| RI-002 | SIGOB — catálogo e CA | Fonte oficial de códigos, descrições e CA. | Entrada | Contrato/credenciais REQUER_DECISAO | Informar desatualização sem sobrescrever evidência histórica. | RF-003,RF-021 |
| RI-003 | SIGOB — custos, estoque e movimentos | Fonte/reconciliação de custo e movimentos. | Bidirecional a definir | Contrato/credenciais REQUER_DECISAO | Pendência conciliável; não duplicar movimento nem inventar custo. | RF-007,RF-022,RF-023,RF-024 |
| RI-004 | Biometria — serviço local/definitivo | Cadastro, verificação facial e prova de vida. | Bidirecional com mínimo de dados | Assinatura/segredo do serviço REQUER_DECISAO | Recusar confirmação digital e orientar contingência física. | RF-012,RF-013,RF-014 |
| RI-005 | Provedor de e-mail corporativo | Envio de Vale não abonado e eventos de entrega. | Saída e retorno de eventos | Chave/API privada e webhooks autenticados se adotados. | Registrar falha, não marcar entregue, permitir reprocessamento. | RF-028 |
| RI-006 | Supabase Auth/PostgreSQL/Storage (estado atual) | Serviços de autenticação, dados, arquivos e regras. | Aplicação ↔ gerenciado | Sessões/serviços e RLS existentes | Não permitir bypass e preservar consistência. | RF-001,RF-002,RF-036 |

**RI-001 — Apdata — colaboradores, Folhas, acessos, foto e administrativo.** Situação reportada: Receptor RPC relatado, conector ausente. **Falha:** Não conceder acesso indevido; sinalizar lote inválido. **Retentativa/reprocessamento:** Idempotente com reconciliação e retries controlados. **Dados sensíveis:** Sim. **Decisões:** DEC-REQ-08, DEC-REQ-10. **Requisitos:** RF-019,RF-020,RF-028.

**RI-002 — SIGOB — catálogo e CA.** Situação reportada: Espelho encontrado; ingestão pendente. **Falha:** Informar desatualização sem sobrescrever evidência histórica. **Retentativa/reprocessamento:** Retentativa e conciliação por identificador oficial. **Dados sensíveis:** Possível. **Decisões:** DEC-REQ-09. **Requisitos:** RF-003,RF-021.

**RI-003 — SIGOB — custos, estoque e movimentos.** Situação reportada: Custo espelhado, estoque manual e movimento pendente. **Falha:** Pendência conciliável; não duplicar movimento nem inventar custo. **Retentativa/reprocessamento:** Idempotente e auditável. **Dados sensíveis:** Sim/financeiro. **Decisões:** DEC-REQ-05, DEC-REQ-09. **Requisitos:** RF-007,RF-022,RF-023,RF-024.

**RI-004 — Biometria — serviço local/definitivo.** Situação reportada: Adapter piloto e função parcial. **Falha:** Recusar confirmação digital e orientar contingência física. **Retentativa/reprocessamento:** Não repetir confirmação com prova expirada; políticas de timeout aprovadas. **Dados sensíveis:** Sim, biométrico. **Decisões:** DEC-REQ-01, DEC-REQ-10. **Requisitos:** RF-012,RF-013,RF-014.

**RI-005 — Provedor de e-mail corporativo.** Situação reportada: Resend em código; operação/entrega não exercitada. **Falha:** Registrar falha, não marcar entregue, permitir reprocessamento. **Retentativa/reprocessamento:** Idempotente e controlado. **Dados sensíveis:** Sim, destinatários/documentos. **Decisões:** DEC-REQ-10. **Requisitos:** RF-028.

**RI-006 — Supabase Auth/PostgreSQL/Storage (estado atual).** Situação reportada: Infra atual reportada; destino futuro não decidido. **Falha:** Não permitir bypass e preservar consistência. **Retentativa/reprocessamento:** Específico por operação; preservar sem alterar inadvertidamente. **Dados sensíveis:** Sim. **Decisões:** DEC-REQ-13. **Requisitos:** RF-001,RF-002,RF-036.

**Especificação de conectores:** todo contrato ainda requer autenticação, direção, payload, periodicidade, tratamento de rejeição, logs, idempotência, retentativa, segurança e referência de dono corporativo antes de implementação. Não executar integrações externas reais no Lovable como parte de ajuste visual.

### 6.8.1 Integrações externas — encaminhamento técnico

Apdata, SIGOB, motor biométrico e e-mail exigem especificação técnica própria. Interfaces/credenciais de homologação, contratos, rate limits, webhooks e políticas de retenção não foram informados. A integração Supabase existente é dependência atual e deve ser preservada até decisão arquitetural registrada.

### 6.8.2 Distribuição, SEO e Aquisição (RAQ)

**Nenhum requisito de aquisição pública, tráfego pago, leads ou SEO foi identificado (total 0).** A Central é sistema corporativo interno. A rota pública de verificação de documentos existe como função de conformidade; os requisitos aplicáveis são RF-031, RN-028, RP-014 e RNF-022 (minimização, integridade, exposição), não marketing.

### 6.8.3 Motion e Microinterações (RMOT)

| ID | Propósito | Comportamento | Tela | Elemento | Validação | Risco |
| --- | --- | --- | --- | --- | --- | --- |
| RMOT-001 | Estado de processamento visível | Feedback de solicitação, envio e confirmação sem animação excessiva. | /solicitacoes,/retiradas | Form,Button | Revisão de UX e reduced motion | Baixo |
| RMOT-002 | Estado biométrico perceptível | Indicar câmera disponível, verificação em curso, recusa e motor offline sem fingir prova aprovada. | /retiradas/$retiradaId | CameraStatus | Teste de clareza e segurança | Médio |
| RMOT-003 | Estados de upload e sincronização | Progressão textual e visual de anexo/fila, com recuperação em falha. | /solicitacoes,/dashboard | Progress,Alert | Reduced motion e teste offline | Baixo |

**Limites:** usar feedback funcional simples, movimento reduzido para preferências do sistema e nenhuma animação que sugira confirmação de entrega antes de sucesso real. A decisão sobre biblioteca especializada de animações não está tomada.

### 6.8.4 IA orquestrada (RAI)

**Nenhum requisito de LLM, agente, RAG, MCP, ferramentas ou chat inteligente foi solicitado ou identificado na Central.** Não criar requisitos artificiais de IA. Reconhecimento facial é integração biométrica especializada (RI-004), não prova de necessidade de orquestração generativa.

### 6.9 Requisitos Operacionais, Infraestruturais e de Ambiente (RO)

| ID | Nome | Comportamento esperado | Ambiente | Critério de validação | Decisão |
| --- | --- | --- | --- | --- | --- |
| RO-001 | Baseline antes de mudar no Lovable | Registrar arquivos, dependências e telas antes de lote de correções. | Lovable | Inventário e diff documentados. | — |
| RO-002 | Mudança visual sem mutação de banco | Correções UX não alteram SQL/RLS/Edge/migrations nem registros. | Lovable | Diff sem alterações proibidas. | — |
| RO-003 | Build pós-correção | Build e smoke tests ao concluir cada lote. | Lovable | Build reproduzido e evidências por fluxo. | — |
| RO-004 | Preservação de Cloud | Inventariar Auth, funções, buckets, RLS, grants, triggers, dados e dependências. | Transição | Checklist de componentes atuais completo. | DEC-REQ-13 |
| RO-005 | GitHub remoto MCM | Exportar código para repositório controlado somente após revisão de frontend. | Pós-Lovable | Inventário, commit inicial e comparação do código exportado. | — |
| RO-006 | Estrutura futura | Avaliar separação /frontend e /backend sem romper TanStack/SQL existente. | Pós-Lovable | Decisão arquitetural registrada. | DEC-REQ-13 |
| RO-007 | Ambientes isolados | Homologar com dados de teste não pessoais; não executar mutações reais durante auditoria. | Homologação/Produção | Fluxos completos em ambiente isolado. | — |
| RO-008 | Docker/Compose | Definir arquivos e serviços de desenvolvimento/produção quando arquitetura aprovada. | Pós-Lovable | Build e smoke por ambiente. | DEC-REQ-13 |
| RO-009 | Configuração e segredos | Documentar variáveis sem versionar tokens/chaves; usar gestão segura de segredos. | Todos | Scan e revisão de .env.example sem segredos. | — |
| RO-010 | Banco e restauração | Definir backup de PostgreSQL, Storage e evidências; testar recuperação. | Homologação/Produção | Ensaio de restauração aprovado. | — |
| RO-011 | Motor biométrico | Homologar hardware, serviço, disponibilidade, retenção e políticas. | Almoxarifados | Piloto supervisionado com cenários adversos. | DEC-REQ-10 |
| RO-012 | Monitoramento de integrações | Falhas Apdata/SIGOB/e-mail e pendências visíveis e rastreáveis. | Produção | Alarmes/logs e teste de retry. | — |
| RO-013 | CI/CD e regressão | Executar builds e testes apropriados ao código exportado. | Pós-Lovable | Pipeline aprovado e smoke pós-deploy. | — |
| RO-014 | Métricas de negócio | Instrumentar volumes, tempo, falha, acurácia de dado e custo com baseline. | Piloto/Produção | Métricas homologadas por SMS. | DEC-REQ-14 |
| RO-015 | Plano de liberação | Exigir critérios de segurança, dados, biometria, integração e operação aprovados. | Produção | Checklist formal assinado por responsáveis. | — |

**Situação do repositório:** ainda não há GitHub remoto como fonte desta aplicação. Organização em `/frontend` e `/backend`, containers, package manager e migração de backend são assuntos **posteriores à fase de ajustes no Lovable**; não impor troca de roteador, lockfile ou reescrita de funções SQL para cumprir padrão visual.

### 6.10 Restrições e Premissas

| Classe | Descrição | Consequência | Responsável sugerido |
| --- | --- | --- | --- |
| Negócio | Entrega digital precisa de biometria real, online, única por retirada | Não aceitar demo, assinatura legada não aprovada ou reuso | SMS/Produto |
| Segurança | TST/Almoxarife não podem acessar custos | Segregação no servidor e nas exportações | TI/Segurança |
| Dependência | Apdata e SIGOB fornecem identidade e materiais/custos | Conciliação e atualização do cadastro/custo dependem de contratos | Integrações |
| Operação | Obras podem operar com conectividade ruim | Contingência física, regularização posterior e mensagens corretas | SMS/Almoxarifado |
| Histórico | Dados de retirada concluída não podem sofrer alteração indevida | Snapshots e política de retificação | SMS/Financeiro/TI |
| Privacidade | Biometria é dado pessoal sensível | Base legal, finalidade, segurança e retenção a definir | Jurídico/Privacidade |
| Tecnologia | Backend e banco já existem na nuvem segundo auditoria | Preservação antes de qualquer migração | Arquitetura |
| Entrega | Corrigir frontend/design no Lovable antes de exportar | Mudanças por lote sem alteração de regras não autorizadas | Frontend/TI |
| Premissa | Representantes operacionais irão validar regras e jornadas | Aprovações ainda não informadas | Sponsor |
| Premissa | Dados reais e baselines não foram inspecionados | Não inventar SLAs, volumes nem metas | Sponsor/SMS |

### 6.11 Riscos técnicos, de produto, segurança, UX e negócio

| ID | Tipo | Descrição | Probabilidade estimada | Impacto | Mitigação candidata | Responsável sugerido |
| --- | --- | --- | --- | --- | --- | --- |
| RISK-001 | Segurança | RPCs legadas de aceite ainda utilizáveis | Alta | Alto | Fechar regra e testar privilégios; impedir novos caminhos não aprovados | TI/SMS |
| RISK-002 | Operacional | Motor biométrico local experimental e sem homologação | Alta | Alto | Piloto real, fallback físico e governança biométrica | TI/SMS |
| RISK-003 | Integração | Conectores corporativos Apdata/SIGOB incompletos | Alta | Alto | Contrato, sincronização e conciliação monitoradas | TI/Integrações |
| RISK-004 | Integridade | Custos, funções e classificação de periodicidade histórica mutáveis | Alta | Alto | Snapshots e retificações auditáveis; regra aprovada | Produto/Banco |
| RISK-005 | UX | Busca trunca acima de 500 e falhas parecem vazio | Alta | Alto | Paginação real e estados de erro explícitos | Frontend/APIs |
| RISK-006 | Qualidade | Ausência de suíte automatizada relatada | Alta | Alto | Testes de transações, RBAC e jornada | QA/TI |
| RISK-007 | Privacidade | Dados biométricos sensíveis, operador externo não inspecionado | Alta | Alto | Avaliação jurídica/técnica e minimização | Segurança/Jurídico |
| RISK-008 | Infraestrutura | Exportação desconectada de Cloud/Storage/RLS | Média | Alto | Inventário e migração incremental com restore | Arquitetura |
| RISK-009 | Produto | Vale pode bloquear entrega via ciência | Média | Alto | Deliberação funcional e testes do fluxo | SMS/Gestão |
| RISK-010 | Governança | Metas e donos não definidos | Média | Médio | Decisions log, aprovações e baseline | Sponsor |
| RISK-011 | Operação | Envio de e-mail confundido com entrega | Média | Médio | Separar estados, eventos e retries | TI/Administrativo |
| RISK-012 | Mudança | Lovable modificou dependências durante auditoria | Média | Médio | Baseline, diff e validação antes de alterações | TI/Frontend |

**As probabilidades são estimativas qualitativas derivadas da auditoria e das dependências declaradas; não são frequência medida.**

### 6.12 Matriz de rastreabilidade — origem → requisito → teste

| RF | Fonte principal | Regra/controle relacionados | Tela | Entidade | Teste candidato | Decisão | Fase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RF-001 | Q-01; A-01 §9 | RN-001, RN-002 /  RP-001 /  RX-001 /  RD-001 /  TST-001 | / | profiles | TST-001 | DEC-REQ-02 | Lovable UI + Engenharia |
| RF-002 | Q-01; A-01 §9 | RN-002, RN-003 /  RP-001, RP-002 /  RNF-002 /  TST-002 | Todas as rotas autenticadas | profiles,usuarios_obras,obras | TST-002 | — | Engenharia |
| RF-003 | Q-01; A-01 §7 | RN-004, RN-005 /  RP-003 /  RD-003 /  RX-002 /  RI-002 /  TST-003 | /solicitacoes | solicitacoes_epi,solicitacao_epi_itens | TST-003 | — | Lovable UI + Engenharia |
| RF-004 | Q-01; A-01 §5 | RN-006 /  RP-004 /  RX-003, RX-006 /  RD-003 /  TST-004 | /solicitacoes | solicitacoes_epi,solicitacao_epi_eventos | TST-004 | — | Lovable UI + Engenharia |
| RF-005 | Q-01; A-01 §8 | RN-006 /  RP-003 /  RD-003, RD-004 /  TST-005 | /solicitacoes | solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos | TST-005 | — | Engenharia + UI |
| RF-006 | Q-01; A-01 §8 | RN-004, RN-007 /  RP-005 /  RD-005 /  TST-006 | /solicitacoes | solicitacoes_epi,retiradas,retirada_itens | TST-006 | — | Engenharia |
| RF-007 | Q-01; A-01 §8 | RN-008 /  RP-005 /  RX-004 /  RI-003 /  TST-007 | /solicitacoes | solicitacoes_epi,solicitacao_epi_eventos | TST-007 | — | Lovable UI + Engenharia |
| RF-008 | Q-01; A-01 §8 | RN-006 /  RP-005 /  RX-004 /  TST-008 | /solicitacoes | solicitacoes_epi,solicitacao_epi_eventos | TST-008 | — | Lovable UI + Engenharia |
| RF-009 | Q-01; A-01 §8 | RN-009 /  RP-006 /  RD-004 /  TST-009 | /solicitacoes | solicitacoes_epi,solicitacao_epi_eventos | TST-009 | DEC-REQ-11 | Engenharia |
| RF-010 | Q-01; A-01 §§7–8 | RN-010, RN-011 /  RP-003 /  RD-006 /  RX-005 /  TST-010 | /solicitacoes, /admin | epi_periodicidades,retirada_item_controle | TST-010 | DEC-REQ-03, DEC-REQ-04 | Engenharia + UI |
| RF-011 | Q-01; A-01 §7 | RN-010, RN-011 /  RP-010 /  RD-006 /  TST-011 | /admin | epi_periodicidades,obras | TST-011 | DEC-REQ-03 | Engenharia |
| RF-012 | Q-01; A-01 §13 | RN-012, RN-013 /  RP-007 /  RD-008 /  RI-005 /  RX-007 /  TST-012 | /retiradas/$retiradaId, /biometria | biometria_cadastros,colaboradores | TST-012 | DEC-REQ-01, DEC-REQ-10 | Engenharia |
| RF-013 | Q-01; A-01 §§7,11,13 | RN-012, RN-014 /  RP-007 /  RD-008 /  RI-005 /  TST-013 | /retiradas/$retiradaId | biometria_verificacoes,biometria_vinculos_aceite | TST-013 | DEC-REQ-01, DEC-REQ-10 | Engenharia |
| RF-014 | Q-01; A-01 §§8,12,17 | RN-004, RN-014, RN-015 /  RP-007 /  RD-005,RD-007,RD-008 /  TST-014 | /retiradas/$retiradaId | retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite | TST-014 | DEC-REQ-01 | Engenharia |
| RF-015 | Q-01; A-01 §§7,15,17 | RN-015, RN-016 /  RP-007 /  RX-008 /  RD-009 /  TST-015 | /solicitacoes, /retiradas/$retiradaId | preparacoes_offline,retiradas,aceites_epi | TST-015 | DEC-REQ-01 | Lovable UI + Engenharia |
| RF-016 | Q-01; A-01 §§7,12 | RN-016, RN-017 /  RP-008 /  RD-009 /  RX-009 /  TST-016 | /solicitacoes | contingencia_documentos,retiradas,solicitacoes_epi | TST-016 | — | Lovable UI + Engenharia |
| RF-017 | Q-01; A-01 §5 | RN-002, RN-018 /  RP-004 /  RX-006 /  RD-005 /  TST-017 | /retiradas, /retiradas/$retiradaId | retiradas,retirada_itens | TST-017 | — | Lovable UI + Engenharia |
| RF-018 | Q-01; A-01 §§12,17 | RN-011, RN-018, RN-019 /  RP-009 /  RD-005,RD-006,RD-010 /  TST-018 | /auditoria, /documentos | retiradas,retirada_item_controle,retirada_item_custos | TST-018 | DEC-REQ-03, DEC-REQ-05, DEC-REQ-06 | Engenharia |
| RF-019 | Q-01; A-01 §§7,9 | RN-002, RN-020 /  RP-010 /  RD-001,RD-002 /  RI-001 /  TST-019 | /admin | profiles,usuarios_obras,obras | TST-019 | — | Engenharia |
| RF-020 | Q-01; A-01 §13 | RN-003, RN-020 /  RP-010 /  RD-001,RD-002 /  RI-001 /  TST-020 | /admin | colaboradores,usuarios_obras,obras | TST-020 | DEC-REQ-08 | Engenharia |
| RF-021 | Q-01; A-01 §13 | RN-019, RN-021 /  RD-011 /  RI-002 /  TST-021 | /solicitacoes, /admin | catalogo_epi_sigob,retirada_itens | TST-021 | DEC-REQ-09 | Engenharia |
| RF-022 | Q-01; A-01 §13 | RN-018, RN-019, RN-022 /  RP-011 /  RD-010 /  RI-003 /  TST-022 | /dashboard | retirada_item_custos,retirada_itens | TST-022 | DEC-REQ-05 | Engenharia |
| RF-023 | Q-01; A-01 §13 | RN-021, RN-022 /  RP-010 /  RI-003 /  TST-023 | /solicitacoes, /admin | retirada_itens,catalogo_epi_sigob | TST-023 | DEC-REQ-09 | Engenharia |
| RF-024 | Q-01; A-01 §§5,7,15 | RN-002, RN-022 /  RP-011 /  RX-010 /  RD-010 /  RI-003 /  TST-024 | /dashboard | retirada_item_custos,retiradas,obras | TST-024 | — | Lovable UI + Engenharia |
| RF-025 | Q-01; A-01 §§8,17 | RN-023 /  RP-011 /  RX-010 /  RD-012 /  TST-025 | /dashboard | colaboradores,obras,retirada_item_custos | TST-025 | DEC-REQ-06 | Engenharia |
| RF-026 | Q-01; A-01 §§7–8 | RN-024 /  RP-012 /  RD-013 /  RI-003 /  TST-026 | /dashboard, /retiradas/$retiradaId | vales_desconto,vale_desconto_itens | TST-026 | DEC-REQ-07 | Engenharia |
| RF-027 | Q-01; A-01 §§8,17 | RN-024, RN-025 /  RP-012 /  RD-013 /  TST-027 | /dashboard | vales_desconto,vale_desconto_eventos | TST-027 | DEC-REQ-07 | Engenharia |
| RF-028 | Q-01; A-01 §§7,13,18 | RN-025, RN-026 /  RP-012 /  RI-001, RI-006 /  RD-013 /  TST-028 | /dashboard | vale_desconto_encaminhamentos,documentos | TST-028 | DEC-REQ-07, DEC-REQ-10 | Engenharia |
| RF-029 | Q-01; A-01 §7 | RN-018, RN-027 /  RP-013 /  RD-014 /  RX-011 /  TST-029 | /documentos, /documentos/emitidos/$documentoId | documentos_epi_emitidos,documento_epi_aceites | TST-029 | — | Lovable UI + Engenharia |
| RF-030 | Q-01; A-01 §§5,7 | RN-027 /  RP-009 /  RD-007, RD-014 /  RX-006 /  TST-030 | /auditoria, /auditoria/$aceiteId, /substituicao/$aceiteId | aceites_epi,aceite_invalidacoes,eventos_aceite | TST-030 | — | Lovable UI + Engenharia |
| RF-031 | Q-01; A-01 §5 | RN-027, RN-028 /  RP-014 /  RD-014 /  RX-012 /  TST-031 | /verificar-documento/$protocolo | documentos_epi_emitidos,eventos_documento | TST-031 | — | Lovable UI + Engenharia |
| RF-032 | Q-01; A-01 §12 | RN-020 /  RP-010 /  RD-002 /  RX-013 /  TST-032 | /admin | colaboradores,obras | TST-032 | DEC-REQ-08 | Lovable UI + Engenharia |
| RF-033 | Q-01; A-01 §§8–9,16 | RN-016, RN-029 /  RP-015 /  RX-008 /  RD-015 /  TST-033 | /solicitacoes, /retiradas | preparacoes_offline | TST-033 | DEC-REQ-12 | Lovable UI + Engenharia |
| RF-034 | A-01 §§5,15,18 | RN-030 /  RP-002 /  RX-003, RX-006 /  RNF-004 /  TST-034 | /solicitacoes,/retiradas,/auditoria,/dashboard | solicitacoes_epi,retiradas,aceites_epi | TST-034 | — | Lovable UI (condicional) + Engenharia |
| RF-035 | A-01 §§5,15,18; D-01 | RN-030 /  RP-002 /  RX-003, RX-004 /  TST-035 | Todas as rotas autenticadas | não se aplica | TST-035 | — | Lovable UI |
| RF-036 | E-01; A-01 §§10,16 | RN-031 /  RO-001, RO-002 /  RNF-016 /  TST-036 | Todas | metadados e configurações existentes | TST-036 | DEC-REQ-13 | Transição pós-Lovable |
| RF-037 | Q-01; A-01 §§12,14 | RN-027, RN-032 /  RP-009 /  RD-014 /  RNF-009 /  TST-037 | /auditoria | solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos | TST-037 | — | Engenharia |

**Limite da matriz:** APIs/RPCs indicadas em evidência são contratos *relatados* e candidatos a validação; não são especificação completa. IDs TST-xxx indicam cenários planejados, não testes existentes ou já aprovados.

### 6.12.1 Matriz Requisito → Fluxo → Tela → API → Entidade → Teste

| Requisito | Fluxo | Tela/rota | API/RPC reportada ou candidata | Entidade principal | Teste |
| --- | --- | --- | --- | --- | --- |
| RF-001 | Login e sessão | / | Cloud Auth / perfil | profiles | TST-001 |
| RF-002 | Autorização por obra/perfil | Todas as rotas autenticadas | RLS/tem_acesso_obra | profiles,usuarios_obras,obras | TST-002 |
| RF-003 | Solicitação | /solicitacoes | criar_solicitacao_epi | solicitacoes_epi,solicitacao_epi_itens | TST-003 |
| RF-004 | Acompanhamento | /solicitacoes | consulta de solicitacoes | solicitacoes_epi,solicitacao_epi_eventos | TST-004 |
| RF-005 | Correção | /solicitacoes | atualizar_solicitacao_epi | solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos | TST-005 |
| RF-006 | Atendimento | /solicitacoes | RPC iniciar atendimento | solicitacoes_epi,retiradas,retirada_itens | TST-006 |
| RF-007 | Falta de estoque | /solicitacoes | RPCs de estoque | solicitacoes_epi,solicitacao_epi_eventos | TST-007 |
| RF-008 | Devolução | /solicitacoes | RPC devolucao | solicitacoes_epi,solicitacao_epi_eventos | TST-008 |
| RF-009 | Cancelamento | /solicitacoes | RPC cancelar | solicitacoes_epi,solicitacao_epi_eventos | TST-009 |
| RF-010 | Periodicidade | /solicitacoes, /admin | avaliar_periodicidade_epi | epi_periodicidades,retirada_item_controle | TST-010 |
| RF-011 | Administração de regras | /admin | RPC admin de regras | epi_periodicidades,obras | TST-011 |
| RF-012 | Cadastro facial | /retiradas/$retiradaId, /biometria | POST /v1/cadastrar (local) | biometria_cadastros,colaboradores | TST-012 |
| RF-013 | Verificação facial | /retiradas/$retiradaId | POST /v1/verificar (local), biometria-real | biometria_verificacoes,biometria_vinculos_aceite | TST-013 |
| RF-014 | Recebimento | /retiradas/$retiradaId | registrar_recebimento_epi_biometrico | retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite | TST-014 |
| RF-015 | Offline | /solicitacoes, /retiradas/$retiradaId | sincronizacao-offline (legado sob revisão) | preparacoes_offline,retiradas,aceites_epi | TST-015 |
| RF-016 | Contingência | /solicitacoes | registrar_contingencia_epi | contingencia_documentos,retiradas,solicitacoes_epi | TST-016 |
| RF-017 | Histórico de retiradas | /retiradas, /retiradas/$retiradaId | consulta retiradas | retiradas,retirada_itens | TST-017 |
| RF-018 | Imutabilidade e retificação | /auditoria, /documentos | triggers SQL; contratos de retificacao pendentes | retiradas,retirada_item_controle,retirada_item_custos | TST-018 |
| RF-019 | Acessos manuais | /admin | admin/RLS | profiles,usuarios_obras,obras | TST-019 |
| RF-020 | Apdata | /admin | sincronizar_acessos_apdata (receptor) | colaboradores,usuarios_obras,obras | TST-020 |
| RF-021 | Catálogo SIGOB | /solicitacoes, /admin | ingestao SIGOB candidata | catalogo_epi_sigob,retirada_itens | TST-021 |
| RF-022 | Custos SIGOB | /dashboard | snapshot de custos SIGOB candidato | retirada_item_custos,retirada_itens | TST-022 |
| RF-023 | Conciliação SIGOB | /solicitacoes, /admin | conciliacao SIGOB candidata | retirada_itens,catalogo_epi_sigob | TST-023 |
| RF-024 | Dashboard | /dashboard | RPC dashboard | retirada_item_custos,retiradas,obras | TST-024 |
| RF-025 | Comparativo | /dashboard | RPC comparativo | colaboradores,obras,retirada_item_custos | TST-025 |
| RF-026 | Vale gerado | /dashboard, /retiradas/$retiradaId | triggers/RPC vale | vales_desconto,vale_desconto_itens | TST-026 |
| RF-027 | Vale decidido | /dashboard | RPC decisao vale | vales_desconto,vale_desconto_eventos | TST-027 |
| RF-028 | PDF e e-mail | /dashboard | enviar-vale-desconto / Resend | vale_desconto_encaminhamentos,documentos | TST-028 |
| RF-029 | Ficha de EPIs | /documentos, /documentos/emitidos/$documentoId | RPC emissao documento | documentos_epi_emitidos,documento_epi_aceites | TST-029 |
| RF-030 | Dossiê e auditoria | /auditoria, /auditoria/$aceiteId, /substituicao/$aceiteId | RPC auditoria/invalidação | aceites_epi,aceite_invalidacoes,eventos_aceite | TST-030 |
| RF-031 | Verificação pública | /verificar-documento/$protocolo | RPC verificacao documento | documentos_epi_emitidos,eventos_documento | TST-031 |
| RF-032 | Importação | /admin | importacao admin existente | colaboradores,obras | TST-032 |
| RF-033 | Offline e cache | /solicitacoes, /retiradas | storage local + sync prevista | preparacoes_offline | TST-033 |
| RF-034 | Paginação | /solicitacoes,/retiradas,/auditoria,/dashboard | consultas paginadas candidatas | solicitacoes_epi,retiradas,aceites_epi | TST-034 |
| RF-035 | Estados de erro | Todas as rotas autenticadas | camada de consulta e estados frontend | não se aplica | TST-035 |
| RF-036 | Exportação | Todas | inventario/portabilidade, sem API definida | metadados e configurações existentes | TST-036 |
| RF-037 | Auditoria de operação | /auditoria | eventos SQL/logs | solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos | TST-037 |

### 6.13 Dependências e integrações

**Gates externos:** Apdata — contrato de dados e Folha; SIGOB — catálogo/CA/custos/movimentos; biometria — motor real homologado, referência e LGPD; e-mail — entrega/bounce/retentativa; Cloud — manutenção do serviço e configuração. Dependências não podem ser consideradas atendidas apenas porque existe código chamador ou espelho local.

### 6.14 Critérios de validação e cenários críticos

- **TST-001 / RF-001:** Credenciais inválidas não iniciam sessão e mostram erro sem revelar detalhes sensíveis. **Teste complementar:** Perfil ausente ou inativo não recebe privilégios operacionais nem financeiros por fallback de interface.
- **TST-002 / RF-002:** Acesso direto por URL a recurso não autorizado retorna negativa, sem dados da obra. **Teste complementar:** Alterar parâmetro de obra/identificador não amplia o acesso à consulta ou mutation.
- **TST-003 / RF-003:** Pedido com vários EPIs é gravado com um único número; reenvio do mesmo token não gera duplicata. **Teste complementar:** Itens, quantidades e motivos inválidos são rejeitados sem gravação parcial.
- **TST-004 / RF-004:** Uma solicitação devolvida exibe motivo e próximo passo, sem perder o número. **Teste complementar:** Erro de busca e limite de resultados não podem ser apresentados como lista integral vazia.
- **TST-005 / RF-005:** Após a correção o número não muda e ficam registrados autor, data, motivo e itens anteriores/novos. **Teste complementar:** Não se altera pedido já concluído por esse fluxo.
- **TST-006 / RF-006:** Dois atendimentos concorrentes não criam duas retiradas para a mesma solicitação. **Teste complementar:** Usuário de outra obra ou perfil sem permissão recebe negativa.
- **TST-007 / RF-007:** Registrar falta de estoque mantém pedido e número; não conclui retirada. **Teste complementar:** Após liberação, pedido retorna à etapa prevista sem perder o histórico.
- **TST-008 / RF-008:** Devolução exige justificativa e mantém identificador original. **Teste complementar:** A tela do TST apresenta motivo, conteúdo e orientação de correção.
- **TST-009 / RF-009:** Pedido concluído não é alterado para cancelado por operação comum. **Teste complementar:** Tentativa de cancelar pedido incompatível é recusada sem efeito colateral.
- **TST-010 / RF-010:** Alerta de antecipação informa critério e permite seguir somente conforme regra aprovada. **Teste complementar:** Alterar periodicidade após entrega não muda silenciosamente a classificação histórica registrada.
- **TST-011 / RF-011:** Usuário operacional não consegue alterar períodos ou severidade. **Teste complementar:** Toda mudança registra valores anterior/novo, autor e vigência quando definida.
- **TST-012 / RF-012:** Sem foto válida do Apdata, o fluxo indica cadastro presencial e não simula reconhecimento concluído. **Teste complementar:** Indisponibilidade do motor ou falta de autorização impede cadastro sem registrar falso sucesso.
- **TST-013 / RF-013:** Reconhecimento negado, expirado, de outra retirada ou com fraude suspeita não permite concluir. **Teste complementar:** Modo demonstração nunca é aceito como prova real de identidade.
- **TST-014 / RF-014:** Repetir a confirmação não cria segundo aceite ou retirada. **Teste complementar:** API/RPC antiga ou caminho offline não permite concluir nova entrega contrariando a regra biométrica.
- **TST-015 / RF-015:** Offline não habilita botão de confirmação biométrica ou digital. **Teste complementar:** Fila legada de aceites não é reprocessada para criar nova entrega digital fora da política.
- **TST-016 / RF-016:** Sem anexo obrigatório ou data/item inválidos, registro é recusado. **Teste complementar:** Documento possui acesso restrito e referência verificável, com distinção explícita de entrega física.
- **TST-017 / RF-017:** Uma entrega antiga além dos primeiros 500 registros continua localizável. **Teste complementar:** TST/Almoxarife não recebem campos de custo nem por exportação/consulta direta.
- **TST-018 / RF-018:** Mudança posterior de severidade, função ou custo não sobrescreve silenciosamente o estado histórico. **Teste complementar:** Tentativa de edição comum de retirada concluída é rejeitada e registrada quando aplicável.
- **TST-019 / RF-019:** Adicionar exceção manual não é apagado por sincronização Apdata. **Teste complementar:** Usuário fora do SMS não consegue atribuir acesso administrativo ou outra obra.
- **TST-020 / RF-020:** Transferência atualiza acessos derivados da Folha sem remover vínculos MANUAL. **Teste complementar:** Reprocessamento do mesmo lote não duplica colaborador, obra ou vínculo.
- **TST-021 / RF-021:** Um código sem CA válido é sinalizado para revisão segundo política aprovada. **Teste complementar:** Atualização de catálogo não altera automaticamente o CA registrado em entrega concluída.
- **TST-022 / RF-022:** Custo não aparece para TST/Almoxarife mesmo após inspeção direta das consultas. **Teste complementar:** Corrigir custo após entrega preserva valor anterior, justificativa e trilha; não altera silenciosamente documentos emitidos.
- **TST-023 / RF-023:** Reprocessamento não duplica movimentação de material. **Teste complementar:** Falha SIGOB preserva a retirada já confirmada e gera pendência de conciliação visível ao autorizado.
- **TST-024 / RF-024:** Gestor de Obra A não enxerga valores da obra B por URL, RPC ou filtro. **Teste complementar:** Erro ou ausência de custo não é representado como custo zero sem identificação da condição.
- **TST-025 / RF-025:** Transferir colaborador de obra não reclassifica indicadores históricos sem regra explicitamente aprovada. **Teste complementar:** Sem base comparável, a interface informa indisponibilidade em vez de ranking enganoso.
- **TST-026 / RF-026:** Evento de perda gera Vale conforme regra aprovada sem duplicação. **Teste complementar:** Ausência de custo não impõe valor inventado e é apresentada como pendência de valoração.
- **TST-027 / RF-027:** Gestor de outra obra e SMS em modo consulta não conseguem deliberar sobre o Vale. **Teste complementar:** Decisão e qualquer eventual ciência não podem impedir entrega de EPI necessária à segurança, conforme regra final aprovada.
- **TST-028 / RF-028:** Falha no provedor não é registrada como entrega concluída; possibilidade de reprocessar sem duplicar. **Teste complementar:** A Central não aplica desconto de folha automaticamente sem processo jurídico/administrativo aprovado.
- **TST-029 / RF-029:** Ficha contém dados das retiradas válidas no período e preserva referências de origem. **Teste complementar:** Documento não incorpora aceite invalidado como válido e não expõe dados biométricos desnecessários.
- **TST-030 / RF-030:** Invalidar aceite não apaga as evidências originais; nova retirada registra a relação substitutiva. **Teste complementar:** Listagem ultrapassa o limite inicial sem omitir registros silenciosamente.
- **TST-031 / RF-031:** Protocolo inexistente ou inválido não revela pessoa, obra, custo ou dado biométrico. **Teste complementar:** Resultado distingue verificado, inválido e indisponível sem fornecer URL de documento privado.
- **TST-032 / RF-032:** Falha na metade da importação não é apresentada como sucesso integral. **Teste complementar:** Formato de R.E. e preservação de dado original seguem contrato validado com RH.
- **TST-033 / RF-033:** Offline não aparece como condição de “salvo no servidor” para solicitação enfileirada localmente. **Teste complementar:** Ao trocar de usuário, dados de cache alheio não ficam acessíveis pela aplicação.
- **TST-034 / RF-034:** Um registro além do item 500 é encontrado por filtro ou paginação autorizada. **Teste complementar:** Erro de consulta não vira zero ou “nenhum registro encontrado” falso.
- **TST-035 / RF-035:** Falha ao carregar dashboard informa indisponibilidade em vez de zeros apresentados como valores reais. **Teste complementar:** Erro de detalhe não é exibido como objeto inexistente; tentativa novamente é possível quando pertinente.
- **TST-036 / RF-036:** Exportação lista explicitamente dependências SQL/RLS/Edge/Auth/Storage e funções externas. **Teste complementar:** Nenhuma mudança visual no Lovable modifica regras SQL ou schema sem autorização e revisão.
- **TST-037 / RF-037:** Transição relevante tem identificador correlacionável, data, ator e desfecho. **Teste complementar:** Falha de integração não é silenciosa e pode ser investigada sem acesso a segredo.

**Estratégia:** realizar testes de leitura, UI e documentação em cenário seguro; testes de concorrência, dados de produção e chamadas corporativas apenas em ambiente autorizado e isolado. Não executar nem presumir testes já realizados.

### 6.15 Maturidade e readiness

**Nível documental proposto: 3/5.** Requisitos, atores, principais regras, critérios e relações existem, mas falta validação de negócio, contratos corporativos, baseline e decisões de histórico/biometria. A especificação funcional pode começar usando hipóteses rotuladas; implementação de regras contestadas **não** deve iniciar sem deliberação.

| Dimensão | Estado | Pode avançar? |
| --- | --- | --- |
| Requisitos funcionais | 37 candidatos; nenhum aprovado formalmente | Para detalhamento e revisão |
| Design System e interface | Fontes de erros e padrões identificados | Para documentação e lotes visuais aprovados |
| Backend/RLS/histórico | Existente parcialmente segundo auditoria; decisões críticas pendentes | Não implementar mudanças de regra livremente |
| Integrações corporativas | Contratos/coleta/homologação pendentes | Planejar, não declarar pronto |
| Produção | Sem testes integrados, segurança ou restore demonstrado | Não |

### 6.16 Requisito × regra × critério × tarefa

| Tipo | Exemplo | Limite |
| --- | --- | --- |
| Requisito | RF-014: concluir retirada somente com aceite biométrico válido. | Declara o comportamento. |
| Regra de negócio | RN-014: verificação aprovada é exclusiva de uma retirada. | Declara a restrição. |
| Critério de aceite | TST-014: segundo aceite/reuso de prova deve falhar. | Define prova verificável. |
| Tarefa técnica | Revisar RPC legada após decisão DEC-REQ-01. | Não equivale à aprovação da regra. |
| UX | RX-007: estados de câmera, falha e reconhecimento claros. | Não substitui autorização no banco. |

### 6.17 Higienização da aplicação existente no Lovable

**Checklist da correção de interface (sem autorização de implementação implícita):**
- [ ] Corrigir fonte não carregada e inconsistência de tokens/raios depois da validação visual da marca.
- [ ] Ajustar estados loading/empty/error/forbidden nas consultas.
- [ ] Ajustar textos antigos de assinatura para não sugerir aceite digital alternativo.
- [ ] Testar desktop/tablet/mobile em telas autenticadas.
- [ ] Melhorar formulários e modais sem trocar payload, endpoint ou semântica.
- [ ] Verificar impressão A4 e consulta pública sem expor dados.
- [ ] Implementar paginação somente se backend/RPC a suportar; não fingir completude em frontend.
- [ ] Conferir que SQL, RLS, Edge, migrations, dados e integrações não mudaram.
- [ ] Registrar diff e build após cada lote.
- [ ] Não alterar roteador, dependências ou organização de repositório só por estética.

### 6.18 Alinhamento técnico e de execução

O projeto atual possui TanStack Start/Router, Bun, SQL/RPC e Edge Functions segundo A-01. Padrões futuros de package manager, `/frontend`/`/backend`, API própria, containers e hospedagem **dependem de decisão de arquitetura**. O documento registra impacto e requisitos de continuidade sem impor reescrita ou migração antecipada.

### 6.19 Roteiros neutros de revisão (uso interno de produto)

**Roteiro de requisito:** conferir origem declarada, o que é implementado, pré/pós-condições, perfil/obra, histórico, falhas, critérios de aceite e pendências antes de aprovar.

**Roteiro de UX:** para cada rota levantar estados de carregamento/erro/indisponibilidade, dados sensíveis, comunicação offline, paginação e responsividade.

**Roteiro de integração:** apurar provedor, contrato, frequência, autenticação, falha, retentativa, reprocessamento idempotente e efeito histórico.

**Roteiro de segurança:** executar apenas em ambiente isolado a matriz negativa de perfis, leitura de custos, vínculo de obra, prova biométrica e verificador público.

## 7. Critérios de aceite deste documento

| Critério | Situação |
| --- | --- |
| Requisitos com IDs, fontes, prioridades e aceite | Atendido como rascunho |
| Regras por perfil/obra | Atendido com testes pendentes |
| Evidência de aplicação existente separada de conformidade | Atendido |
| Matriz requisito/tela/serviço/entidade/teste | Atendido, contratos não definitivos |
| Integrações e riscos registrados | Atendido, provedores pendentes |
| Decisões bloqueadas explicitamente | Atendido |
| Escopo de frontend Lovable protegido | Atendido |
| Testes reais executados | Não executados nesta etapa |
| Aprovação de Produto/SMS/TI | Pendente |

## 8. Procedimentos sugeridos de validação

1. Revisar Q-01 com SMS e equipe operacional, confirmar o escopo por jornada.
2. Validar DEC-REQ-01 a DEC-REQ-14, em especial segurança biométrica, Vale sem bloquear entrega, tempo histórico e custos.
3. Confirmar identificadores com a aplicação por inspeção independente quando exportada.
4. Priorizar correções UX do Lovable com aprovação de lote e verificações de ausência de mudanças backend.
5. Definir cenários isolados de teste antes de executar transações e integrar corporações.
6. Formalizar responsáveis e aceites no log de decisões.

## 9. Boas práticas e salvaguardas

- Preservar regra declarada pelo negócio mesmo quando implementação parcial diverge; registrar o desvio.
- Não tratar “implementado” relatado como “validado”.
- Segregar dados de custo no serviço, não apenas por renderização.
- Não assumir que transferência modifica o histórico passado.
- Não inventar retenção biométrica, precisão, SLA ou limite de operação.
- Não completar entrega digital com demonstração de câmera, assinatura antiga ou offline.
- Não confundir emissão de PDF com entrega de e-mail ou com desconto em folha.
- Revisar mudança de frontend por diff e testes direcionados.

## 10. Estrutura documental neutra sugerida

```text
docs/
├── diagnosticos/estado-atual.md
├── contexto/fato-contexto.md
├── produto/brief-mestre.md
├── produto/discovery-tecnica-estrategica.md
├── produto/requisitos-sistema.md
├── produto/especificacao-funcional.md
├── experiencia/design-system.md
├── experiencia/frontend.md
└── decisions/decision-log.md
```
**Os caminhos são sugestões para quando o projeto for exportado; não representam arquivos existentes no repositório.**

## 11. Handoff para documentos e frentes subsequentes

| Destino | Conteúdo entregue | Limite / decisão pendente |
| --- | --- | --- |
| Especificação Funcional | RF-001–037, estados e aceite; jornadas de pedido/retirada/contingência/Vale/documentos | Concluir fluxos alternativos e decisões DEC-REQ |
| Design System | RX-001–018, telas, componentes e estados; fonte, cores, impressão | Marca/UX validados; sem alteração de regra |
| Frontend | Rotas e estados; RNF responsividade; tratamento de 500/erros e permissões visuais | Verificar contrato RPC antes de paginação real |
| Arquitetura | Infra existente, continuidade, critérios de exportação e integridade | DEC-REQ-13 |
| Backend | Regras RN-001–032, idempotência, biometria, histórico/custos e legado | Decisões críticas |
| APIs e contratos | Operações reportadas/candidatas e erros por perfil | Assinaturas completas ainda não verificadas |
| Banco de dados | RD-001–017, unicidade, snapshots e retificações | Schema final a validar |
| Infraestrutura | RO-001–015, backup, restore, operação de biometria | Arquitetura e provedores pendentes |
| Segurança/LGPD | RP-001–016, RNF de sigilo, biometria, exposição pública | Base legal/retencao/aprovacao |
| Testes/Qualidade | TST-001–037 candidatos, cenários negativos e integração | Executar em ambiente seguro |
| CI/CD | Build e diff pós-Lovable; checks e smoke pós-exportação | Pipeline futuro |
| Observabilidade | Falhas, correlação de eventos, status de e-mail e integração | Dono e ferramenta pendentes |
| Governança/treinamento | Papéis, fluxos de exceção, decisões e responsáveis | Nomes/aceite pendentes |
| Métricas/Dashboard | RF-024/025, recortes de função/obra, baseline | DEC-REQ-06/14 |
| Integrações | RI-001–006, contratos e políticas de reprocessamento | Apdata/SIGOB/biometria/e-mail não homologados |
| SEO/aquisição | Sem demanda; verificação pública requer privacidade | Não abrir projeto de marketing |
| Motion | RMOT-001–003 com propósito e reduced motion | Não introduzir biblioteca sem necessidade |
| IA | Nenhum agente ou LLM requerido | Reavaliar somente com demanda formal |

## 12. Próximos passos e decisão de avanço

**Recomendação:** prosseguir com a especificação funcional usando este catálogo como minuta, sempre preservando decisões abertas. Em seguida especificar Design System/Frontend e executar correções de interface no Lovable em pequenos lotes aprovados. Exportar depois de validar UI e documentação, sem confundir exportação com migração automática do banco/arquivos.

**Bloqueadores de operação plena:** biometria real homologada, caminhos legados de aceite, integração Apdata/SIGOB, integridade histórica/financeira, testes críticos, análise atual de segurança e plano de backup/restauração. Este catálogo não considera esses bloqueadores resolvidos.

## 13. Checklist rápido de revisão

- [x] Fontes e nível de evidência separados.
- [x] Identificadores únicos, prioridades e status documental de RFs.
- [x] Regras de negócio, permissões, dados, integração e experiência vinculados.
- [x] Critérios de aceite candidatos, matriz de rastreabilidade e testes.
- [x] Estado existente do backend gerenciado considerado.
- [x] Regras de frontend Lovable preservadas sem autorização implícita para SQL.
- [x] Não há exigência inventada de IA ou marketing.
- [ ] Aprovação de negócio/SMS/TI/QA.
- [ ] Contratos e retentativas corporativas definidos.
- [ ] Decisões históricas/biométricas/Vales resolvidas.
- [ ] Requisitos de campo homologados e testes executados.
- [ ] Metas de SLA/volume aprovadas.

## 14. Log de decisões propostas (em revisão)

| ID | Questão aberta | Área responsável sugerida | Impacto |
| --- | --- | --- | --- |
| DEC-REQ-01 | RPCs antigos de assinatura/aceite offline: revogar uso novo, manter leitura ou exceção formal? | SMS/Produto/TI | RF-014,RF-015, RN-015 |
| DEC-REQ-02 | Regra de perfil ausente, bootstrap admin e fallback offline. | TI/Segurança | RF-001,RF-002, RN-001 |
| DEC-REQ-03 | Classificação histórica versus recálculo de periodicidade/severidade. | SMS/Produto | RF-010,RF-011,RF-018 |
| DEC-REQ-04 | Referência para periodicidade: apenas concluída ou não cancelada. | SMS/Produto | RF-010 |
| DEC-REQ-05 | Versionamento/correção de custo SIGOB e documentos emitidos. | Financeiro/SIGOB/TI | RF-018,RF-022 |
| DEC-REQ-06 | População de comparação por obra/função atual ou histórica. | RH/Gestão | RF-025 |
| DEC-REQ-07 | Vale/ciência versus entrega incondicional de EPI; fluxo jurídico-administrativo. | Gestão/SMS/Jurídico | RF-026,RF-027,RF-028 |
| DEC-REQ-08 | Formato R.E., foto Apdata, histórico de Folha, regra de importação. | RH/Apdata/Produto | RF-020,RF-032 |
| DEC-REQ-09 | Contratos, periodicidade, origem e conciliação de SIGOB. | SIGOB/Almoxarifado/TI | RF-021,RF-022,RF-023 |
| DEC-REQ-10 | Provedor e política biométrica, LGPD, retention e e-mail corporativo. | TI/Segurança/Jurídico | RF-012,RF-013,RF-028 |
| DEC-REQ-11 | Quem cancela pedidos e em quais estados. | SMS/TST/Almoxarifado | RF-009 |
| DEC-REQ-12 | Política de dados locais/offline, janela 24h e limpeza. | TI/Segurança/Operação | RF-033 |
| DEC-REQ-13 | Destino de Auth/Storage/SQL, exportação, /frontend/backend, Docker e migração. | TI/Arquitetura | RF-036 |
| DEC-REQ-14 | SLA, volumes reais, metas de tempo, baseline e qualidade. | Sponsor/SMS/TI | RNF-019, RO-014 |

**Política de mudança:** qualquer alteração posterior em RF/RN/RP/RI deve indicar quais fluxos, testes, telas, dados e documentos são afetados. Nenhum registro proposto acima equivale a decisão assinada.

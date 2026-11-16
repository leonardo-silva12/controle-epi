# CENTRAL DE EPIs MCM — BRIEF MESTRE

> **Código do documento:** MCM-BRF-001  
> **Versão:** 1.0  
> **Data de elaboração:** 12/11/2026  
> **Situação:** EM REVISÃO — não representa aprovação formal de escopo, arquitetura ou implantação  
> **Organização:** MCM  
> **Classificação:** sistema corporativo interno; evolução de aplicação já existente  
> **Ambiente atual:** Lovable e serviços gerenciados vinculados  
> **Estratégia de execução registrada:** consolidar produto e experiência, corrigir frontend no Lovable e só então exportar para repositório GitHub da MCM  
> **Responsável pela validação de produto:** a definir  
> **Revisores e aprovadores:** SMS, TI/Engenharia, representante do Almoxarifado, TST e Gestão — designações nominais pendentes

## 0. Metadados, origem e confiabilidade

Este documento estabelece **visão, propósito, escopo, recorte prioritário, entregáveis, indicadores, riscos e estratégia de execução** para a Central de EPIs da MCM. Descreve **o que se pretende entregar e por quê**; não formaliza contratos finais de API, schemas, migrations, telas detalhadas, critérios transacionais ou soluções definitivas de infraestrutura.

### 0.1 Fontes e categorias de evidência

| Código | Fonte | Uso nesta versão | Limite da fonte |
|---|---|---|---|
| Q-01 | Questionário respondido pelo idealizador | Problema, objetivos, perfis, capacidades, regras, dependências e conclusão esperada | Representa **declaração de negócio**, não comprovação de implantação |
| A-01 | Auditoria técnica do Lovable, datada de 12/11/2026 | Código, rotas, banco, integrações, riscos, limitações e pendências reportadas | Resultados **relatados pela plataforma**, sem auditoria independente do código exportado |
| D-01 | Diagnóstico Técnico do Estado Atual da Central de EPIs MCM, v1.0 | Síntese de situação existente e lacunas | Minuta em revisão, derivada principalmente de A-01 |
| C-01 | Fato e Contexto da Central de EPIs MCM, v1.0 | Fato gerador, impactos, hipóteses e decisões em aberto | Elaborado, sujeito à validação de representantes funcionais |
| E-01 | Direcionamento de execução comunicado para este projeto | Corrigir frontend/design no Lovable antes da exportação ao GitHub | Decisão de **sequência de trabalho**, não de arquitetura definitiva |

**Convenção de evidência:** `DECLARADO` = afirmação do idealizador; `RELATADO` = achado técnico reportado pelo Lovable; `DECIDIDO` = orientação efetivamente escolhida para a execução; `HIPOTESE` = proposição que precisa ser validada; `REQUER_DECISAO` = ponto não aprovado; `NAO_IDENTIFICADO` = não há evidência suficiente.

**Regra:** implementação relatada não é homologação funcional. A distinção entre **estado atual**, **estado desejado** e **recomendação** será mantida ao longo de todo o projeto.

```yaml
brief:
  id: MCM-BRF-001
  name: Central de EPIs MCM — Brief Mestre
  version: '1.0'
  status: em_revisao
  created_at: '2026-11-12'
  updated_at: '2026-11-12'
  author: consolidacao_assistida
  product_owner: a_definir
  sponsor: a_definir
  tech_lead: a_definir
  approvers: [sms_a_definir, ti_a_definir, gestor_responsavel_a_definir]
  source_documents: [Q-01, A-01, D-01, C-01, E-01]
  project_classification: sistema_corporativo_interno
  current_platform: Lovable
  current_maturity_reported: nivel_4_integracao_parcial
  technical_readiness_independently_verified: false
  execution_decision: frontend_e_design_no_lovable_antes_da_exportacao
  repository_status: ainda_nao_exportado
  decision_log_path: docs/decisions/decision-log.md
```

## 1. Aplicação deste brief no cenário atual

A iniciativa já dispõe de aplicação existente. O brief é necessário **não para justificar um software partindo do zero**, mas para alinhar o produto e impedir que a aparência ou a existência de código seja confundida com atendimento dos objetivos empresariais.

O projeto avança em duas frentes coordenadas:

1. **Convergência funcional e de experiência:** validar contexto, escopo, regras, jornadas, prioridades, design e frontend; realizar correções seletivas na plataforma atual.
2. **Evolução tecnológica e operacional subsequente:** preservar e verificar a base existente, decidir a arquitetura de destino, integrar sistemas corporativos, homologar biometria, testar, documentar e preparar produção.

A aprovação deste brief deve confirmar a **direção do produto**, não a adequação legal da biometria nem a suficiência técnica do ambiente gerenciado.

## 2. Papel e limites do Brief Mestre

O brief responde: **qual problema importa**, **quem precisa da solução**, **qual valor se espera**, **quais capacidades são centrais**, **o que deve ser priorizado**, **quais riscos e dependências condicionam o projeto** e **como será conduzida a próxima fase**.

Não estabelece por si só:

- Requisitos funcionais numerados e completos com todas as exceções.
- Semântica definitiva de periodicidade, custo histórico e ciência do Vale Desconto.
- Motor, fornecedor, arquitetura ou base legal definitiva da biometria.
- Contratos de integração corporativa, limites de API ou periodicidade de sincronização.
- Regras finais de migração de Auth, Storage, SQL ou servidores.
- SLA, RTO/RPO, metas numéricas de adoção e disponibilidade sem medição prévia.

Esses itens são encaminhados para a investigação técnica, os requisitos, os fluxos e os documentos de implementação adequados.

## 3. Relação com o estado atual da aplicação

### 3.1 Estado atual reportado

A-01 classifica a Central como **Nível 4 — integração parcial**, e relata:

| Área | Situação reportada | Implicação para o brief |
|---|---|---|
| Frontend | 13 telas de conteúdo, React 19/TanStack Start e Router, interface MCM | Preservar investimentos e corrigir inconsistências pontuais |
| Persistência | 32 tabelas de aplicação com RLS e 31 migrations | Tratar modelo existente como ativo a analisar, não descartar automaticamente |
| Regras transacionais | RPCs SQL, constraints, triggers, armazenamento e evidências | Proteger comportamento histórico e vínculos existentes |
| Documentos | Emissão, verificação pública e Storage privado reportados | Garantir integridade e acesso apropriado a arquivos |
| Biometria | Integração parcial com serviço local externo, piloto e demo | Não usar aparência de validação como prova de reconhecimento produtivo |
| Apdata | Receptores/espelhos parciais e documentação; conector completo ausente | Planejar sincronização e responsabilização por dados |
| SIGOB | Catálogo, CA e custos espelhados; ingestão/conciliação incompletas | Priorizar dados oficiais e rastreabilidade financeira |
| E-mail | Código para PDF/Resend, sem comprovação de entrega final | Diferenciar aceitação por API de entrega real ao destinatário |
| Qualidade | Sem suíte automatizada identificada; segurança atual não demonstrada | Homologação condicionada a testes e avaliação de segurança |

**Confiança:** alta quanto ao conteúdo descrito pelo relatório, mas **não há verificação independente dos arquivos, execução autenticada ou teste fim a fim**.

### 3.2 Achados que alteram a estratégia

1. **Não iniciar reescrita integral presumindo ausência de backend.** A base atual possui regras e persistência relatadas como reais.
2. **Não transformar a etapa visual em migração estrutural.** Modificações no Lovable precisam preservar Auth, Storage, políticas, funções e fluxo de dados, salvo autorização posterior.
3. **Não considerar resolvidas as integrações corporativas.** Conectores completos e homologação estão pendentes.
4. **Não declarar solução pronta para produção.** O relatório aponta lacunas de qualidade, segurança e governança.
5. **Registrar alterações de baseline.** Durante a auditoria somente leitura, o Lovable informou mudanças em dois arquivos de código e atualização de pacotes. É necessária conferência posterior do estado efetivo.

### 3.3 Itens que não são decisões de negócio

- O uso atual do Bun, TanStack Router e PostgreSQL gerenciado não obriga manter nem substituir essas escolhas na arquitetura definitiva.
- O fato de uma tela permitir determinada ação não significa que a área de negócio a tenha aprovado.
- Um dashboard conectado a RPCs não comprova que todos os dados do SIGOB estejam disponíveis, reconciliados ou historicamente corretos.

## 4. Estratégia de execução aprovada

### 4.1 Sequência orientadora

```text
Aplicação existente no Lovable
    ↓
Diagnóstico técnico preliminar e contexto do projeto
    ↓
Visão, Discovery, requisitos e especificação funcional
    ↓
Design System e especificação de frontend
    ↓
Correções pontuais de UX/UI e frontend no Lovable
    ↓
Validação visual, funcional e de regressão do escopo modificado
    ↓
Exportação íntegra do código para repositório GitHub da MCM
    ↓
Verificação independente da base e decisão arquitetural
    ↓
Evolução de backend, APIs, banco, integrações e infraestrutura
    ↓
Segurança, testes integrados, implantação e homologação corporativa
```

### 4.2 Critérios de controle entre fases

| Marco | Saída verificável | Condição para avançar |
|---|---|---|
| M1 — Alinhamento | Contexto, brief, hipóteses, prioridades e responsáveis | Concordância mínima das áreas decisoras sobre direção funcional |
| M2 — Definição funcional | Requisitos, regras, permissões, fluxos e exceções | Divergências relevantes resolvidas ou formalmente bloqueadas |
| M3 — Definição de experiência | Tokens, componentes, rotas, estados e critérios responsivos | Orientações de interface aprovadas, sem introduzir alterações de domínio |
| M4 — Ajustes no Lovable | Mudanças rastreadas por tela e comportamento | Avaliação da regressão das funcionalidades atingidas |
| M5 — Exportação | Código, configurações e dependências inventariadas; plano de preservação do Cloud | Conferência da completude do export e versão de referência |
| M6 — Evolução técnica | Decisão de arquitetura e plano de integração testável | Validação de dados, segurança, rollback e dependências |
| M7 — Operação | Evidências de autenticação, fluxos, integrações, segurança e recuperação | Homologação formal corporativa; não apenas build bem-sucedido |

### 4.3 Restrições da etapa no Lovable

**Permitido após aprovação específica:** corrigir rótulos, navegação, estados de loading/erro/vazio, responsividade, inconsistência visual, estrutura de componentes de interface e desempenho de consultas sem alterar semântica de negócio.

**Não autorizado automaticamente:** alterar ou remover migrations, triggers, índices, RLS, funções SQL, Auth, conteúdo de Storage, integração biométrica, regras de custos, permissões reais ou contratos corporativos; também não é autorizada exclusão de dados e deploy em produção.

Algumas correções de consulta, paginação ou autorização podem tocar contratos/backend. Nesses casos, devem ser separadas, avaliadas e aprovadas antes de execução, mesmo que a necessidade tenha sido descoberta durante a revisão do frontend.

## 5. Alinhamento com a governança operacional

O brief será tratado como documento **em revisão** até serem identificados o sponsor, o responsável por produto e os aprovadores de regras críticas. A participação de SMS, Almoxarifado, TST, Gestores de Obra, TI, RH/Apdata e responsáveis pelo SIGOB será necessária em diferentes níveis.

As evidências disponíveis não identificam nomes, orçamento, cronograma, quantitativos de usuários, número de obras, volume de entregas, disponibilidade contratada ou fornecedores biométricos definitivos. **Nenhum desses dados foi inventado.**

## 6. Registro de decisões e pendências

### 6.1 Direcionamento já decidido

| ID | Decisão | Justificativa | Estado | Origem |
|---|---|---|---|---|
| DEC-BRF-001 | Concluir definições funcionais e de experiência; ajustar frontend/design no Lovable antes de exportar para GitHub MCM. | Reduzir retrabalho e preservar a aplicação existente. | **DECIDIDO** | E-01 |

### 6.2 Questões que requerem decisão

| ID | Assunto | Decisão requerida | Responsável sugerido | Impacto |
|---|---|---|---|---|
| DEC-BRF-002 | Caminhos antigos de assinatura/aceite | Definir se ficam apenas para histórico ou possuem exceção controlada. | SMS, Produto, TI | Segurança e conclusão de retirada |
| DEC-BRF-003 | Biometria definitiva | Provedor, precisão, prova de vida, operação por estação e contingência. | TI, Segurança, SMS | Viabilidade da entrega digital |
| DEC-BRF-004 | Entrega e ciência do Vale | Separar evento de entrega de etapa financeira sem violar a regra de não bloqueio. | SMS, Gestão, RH/Jurídico | Fluxo e conformidade |
| DEC-BRF-005 | Periodicidade histórica | Congelar classificação por entrega, versionar ou permitir recálculo com trilha. | SMS, Produto | Indicadores e auditoria |
| DEC-BRF-006 | Retirada de referência | Decidir se cálculo considera apenas retiradas concluídas. | SMS, Almoxarifado | Reposição antecipada |
| DEC-BRF-007 | Correções de custo SIGOB | Definir ajustes sem sobreposição indevida de valores históricos. | SIGOB, Financeiro, TI | Histórico e Vale Desconto |
| DEC-BRF-008 | Comparativos históricos | Definir relação temporal entre obra, função e pessoa. | Gestão, Apdata | Indicadores gerenciais |
| DEC-BRF-009 | Arquitetura pós-exportação | Manter Cloud, migrar parcialmente ou construir backend próprio, com preservação. | TI/Arquitetura | Custo, infraestrutura e risco de migração |
| DEC-BRF-010 | Cadastro e importação | Contrato oficial de R.E., tratamento de telefone e integridade de importações. | Apdata, SMS | Qualidade cadastral |
| DEC-BRF-011 | Governança LGPD | Definir responsáveis, base legal, finalidade, retenção, descarte e uso da biometria. | Jurídico, Privacidade, TI | Bloqueio de produção |
| DEC-BRF-012 | Metas e responsáveis | Fixar sponsor, aprovadores, indicadores, baseline e marcos. | MCM/Produto | Aceite e acompanhamento |

**Todas as linhas `DEC-BRF-002` a `DEC-BRF-012` estão PENDENTES.** Não executar mudanças nas regras associadas antes da decisão formal correspondente.

## 7. Entradas estruturadas do brief

```yaml
project:
  name: Central de EPIs MCM
  codename: Central de EPIs
  version: '1.0-documental'
  start_date: nao_identificada
  end_date: nao_identificada
  status: definicao_e_evolucao_de_projeto_existente
  classification: sistema_corporativo_interno
  origin: fato_contexto_e_auditoria

current_state_context:
  has_existing_project: true
  source: Lovable
  current_status: integracao_parcial_reportada
  evidence_level: medio_ate_confirmacao_independente
  key_findings:
    - frontend_com_rotas_e_componentes
    - regras_e_persistencia_gerenciadas_existentes
    - apdata_sigob_sem_conectores_completos
    - biometria_produtiva_nao_homologada
    - caminhos_legados_de_aceite
    - historico_de_periodicidade_e_custos_a_governar
  execution_mode: projeto_existente_no_lovable

vision:
  purpose: Centralizar o ciclo de EPI com rastreabilidade e acesso proporcional ao perfil
  tagline: Do pedido a evidencia de entrega, com visibilidade e controle por obra
  context_summary: Fragmentacao operacional e documental declarada pelo idealizador
  value_proposition: Registro integrado de solicitacao, entrega, comprovantes e custos
  problem_statement: Etapas e dados de EPI desconectados dificultam acompanhamento e auditoria
  opportunity_statement: Padronizar operacao e fornecer informacao gerencial confiavel
  product_principles:
    - seguranca_do_trabalhador_e_continuidade_da_entrega
    - evidencia_e_rastreabilidade_sem_sobreposicao_historica_indevida
    - segregacao_financeira_e_de_acesso_por_obra
    - dados_corporativos_oficiais_com_conciliacao
    - acessibilidade_e_operacao_clara_em_contexto_de_campo
  success_criteria:
    - concluir_jornada_de_entrega_autorizada_com_evidencia_valida
    - consultar_historico_e_documentos_sem_perda_de_rastreabilidade
    - segregar_custos_por_perfil_e_obra
    - integrar_e_conciliar_dados_corporativos
  risks_initial:
    - biometria_e_dados_sensiveis
    - integrações_corporativas_dependentes_de_terceiros
    - alteracao_de_historico
    - legados_de_aceite_e_inconsistencias_de_fluxo

objectives:
  business_objectives:
    - melhorar_governanca_de_EPI
    - melhorar_visibilidade_e_qualidade_de_custos
  product_objectives:
    - jornada_clara_para_quatro_perfis
    - solicitar_atender_confirmar_auditar_sem_fluxos_desconectados
  technical_objectives:
    - preservar_base_existente
    - evoluir_controles_e_integrações_com_testes
    - reduzir_pontos_de_erro_e_listagens_incompletas
  operational_objectives:
    - diminuir_retrabalho_e_documentos_dispersos
    - permitir_contingencia_formal_quando_nao_houver_conectividade
  infrastructure_objectives:
    - exportacao_controlada_apos_ajustes_no_lovable
    - definir_destino_dos_servicos_gerenciados
    - homologacao_e_recuperacao_antes_de_producao
  measurable_results:
    - metric: percentual_de_retiradas_com_evidencia_valida
      baseline: nao_identificado
      target: definir_com_SMS
      timeframe: definir_no_plano_de_homologacao
    - metric: divergencias_entre_Central_e_SIGOB
      baseline: nao_identificado
      target: definir_com_integracoes
      timeframe: definir_apos_contrato_de_dados
    - metric: tempo_de_atendimento_por_retirada
      baseline: nao_identificado
      target: definir_com_Almoxarifado
      timeframe: definir_em_piloto

stakeholders:
  sponsor: a_definir
  product_owner: a_definir
  tech_lead: a_definir
  design_lead: a_definir
  devops_or_infra_owner: a_definir
  end_users:
    - TST
    - Almoxarife
    - SMS
    - Gestor_de_Obra
  indirectly_affected:
    - Colaborador_recebedor_sem_login
    - Administrativo_destinatario_de_Vale_sem_login
  external_parties:
    - Apdata_RH
    - SIGOB_materiais
    - fornecedor_biometrico_a_definir
    - servico_de_email_corporativo

scope:
  in_scope:
    - solicitacoes_e_correcao
    - atendimento_e_retirada
    - biometria_e_evidencias
    - contingencia_fisica
    - periodicidade_e_catalogo
    - documentos_e_auditoria
    - dashboards_por_perfil_e_obra
    - Vales_Desconto
    - administracao_de_acessos
    - integracoes_corporativas
  out_of_scope_current_lovable_phase:
    - migracao_de_dados_e_reestruturacao_de_backend
    - mudanca_na_regra_de_biometria_ou_financeira_sem_aprovacao
    - implantacao_produtiva
  assumptions:
    - sistema_de_uso_corporativo_interno
    - dados_oficiais_de_pessoas_serao_fornecidos_pelo_Apdata
    - dados_de_materiais_e_custos_serao_fornecidos_pelo_SIGOB
  constraints:
    - seguranca_e_segregacao_de_custos
    - biometria_obrigatoria_na_retirada_digital
    - preservacao_historica
    - contingencia_sem_aceite_digital_offline
    - protecao_de_dados_sensiveis
  dependencies:
    - TI_e_SMS
    - RH_Apdata
    - SIGOB
    - fornecedor_biometrico
    - email_corporativo
  open_questions:
    - semantica_e_tratamento_de_legados
    - historico_e_correcao_de_custos
    - provedores_e_contratos
    - aprovadores_metas_e_prazos

experience_direction:
  target_experience: clara_segura_rastreavel_e_eficiente
  primary_journeys:
    - solicitar_e_acompanhar
    - atender_e_confirmar
    - auditar_e_emitir_ficha
    - analisar_custos_e_Vale
  key_screens_expected:
    - acesso
    - solicitacoes
    - retiradas_e_detalhe
    - dashboard
    - auditoria_e_dossie
    - documentos
    - biometria
    - administracao
    - verificacao_de_documento
  design_system_implications:
    - preservar_identidade_MCM
    - padronizar_tipografia_tokens_e_componentes
    - explicitar_erro_vazio_loading_sucesso
    - garantir_contraste_acessibilidade_e_mobile
  frontend_implications:
    - preservar_rotas_e_integracoes
    - corrigir_estados_e_paginacao_sob_escopo_controlado
    - evitar_ocultacao_de_erros
    - respeitar_permissoes_visuais_e_do_servidor
  accessibility_requirements:
    - navegacao_por_teclado
    - foco_visivel
    - texto_legivel_e_contraste
    - feedback_nao_dependente_apenas_de_cor
  responsiveness_expectations: [desktop, mobile_responsivo, tablet_quando_aplicavel]
  motion_direction:
    has_motion_expectation: parcial
    motion_purpose: feedback_operacional
    possible_motion_contexts: [processamento_biometrico, envio, carregamento, validacao]
    specialized_motion_document_required: nao_no_escopo_atual
  ai_experience_direction:
    has_ai_experience: nao_identificada
    ai_user_touchpoints: []
    ai_value_hypothesis: nao_aplicavel_neste_momento
    ai_orchestration_document_required: false

solution_overview:
  proposed_solution: evoluir_Central_existente_ate_sistema_corporativo_integrado
  main_capabilities:
    - solicitar_e_corrigir
    - atender_e_confirmar_recebimento
    - historico_e_ficha
    - periodicidade_e_relatorios
    - vales_e_indicadores
    - sincronizacao_Apdata_SIGOB
  non_functional_expectations:
    - seguranca
    - disponibilidade_condizente_com_operacao
    - rastreabilidade
    - recuperacao
    - usabilidade
  data_expectations:
    - cadastro_funcional_vindo_do_Apdata
    - catalogo_e_custos_vindo_do_SIGOB
    - snapshots_de_CAs_custos_e_contextos_historicos
  integration_points:
    related_systems: [Apdata, SIGOB, servico_biometrico, email_corporativo]
    api_contracts_finalized: false
    reconciliation_policy_finalized: false
  acquisition_signals:
    public_marketing_page: false
    seo_or_paid_acquisition_in_scope: false
    public_document_verification_requires_privacy_review: true
  motion_signals:
    motion_core_to_product: false
    need_for_accessible_feedback: true
  ai_orchestration_signals:
    agent_or_llm_or_rag_required: false
    note: biometria_nao_implica_IA_generativa

delivery_strategy:
  lovable_usage: true
  frontend_first_flow: true
  post_lovable_reorganization_required: a_avaliar
  existing_package_manager: bun
  existing_router: TanStack_Router
  existing_framework: TanStack_Start
  future_package_manager_standard: requer_decisao_com_base_no_codigo
  future_router_change_required: false
  frontend_dev_port: a_definir_apos_exportacao
  backend_dev_port: a_definir_conforme_arquitetura
  docker_required_for_independent_deployment: a_definir_na_arquitetura
  local_environment_required: true
  production_environment_target: corporativo_a_definir
  current_cloud_data_and_services_must_be_preserved: true
  deployment_not_authorized_by_this_brief: true

mvp_definition:
  mvp_goal: validar_ciclo_seguro_de_solicitacao_entrega_e_rastreabilidade
  must_have:
    - perfis_e_escopo_por_obra
    - solicitacao_multi_item_e_unica_retirada_aceite
    - biometria_definitiva_para_entrega_digital
    - contingencia_fisica_rastreavel
    - historico_inalteravel_ou_correcao_controlada
    - dados_corporativos_essenciais_confiaveis
    - controles_basicos_de_documentacao_e_segurança
  should_have:
    - indicadores_financeiros_e_fichas_consolidadas
    - fluxo_de_vales_conforme_regras_aprovadas
    - reconciliacao_e_monitoramento_completos
  could_have:
    - melhoria_de_paineis_e_filtros_avancados
    - refinamentos_de_microinteracao
  wont_have_now:
    - paginas_de_marketing_e_aquisicao
    - assistentes_generativos_e_agents
    - expansoes_nao_vinculadas_a_gestao_de_EPIs
  release_strategy: piloto_controlado_se_aprovado_depois_homologacao_e_rollout

deliverables:
  key_outputs:
    - definicao_funcional_e_experiencia
    - frontend_validado_no_Lovable
    - exportacao_integral_para_GitHub_MCM
    - arquitetura_de_destino_e_integracoes
    - implantacao_e_homologacao_corporativas
  acceptance_criteria:
    - segregacao_perfil_obra_custos_comprovada
    - evidencias_de_retirada_digital_validas
    - integracoes_homologadas
    - historicos_e_documentos_preservados
    - testes_e_segurança_aprovados
  documentation_expected:
    - brief_mestre
    - discovery
    - requisitos
    - especificacao_funcional
    - design_system
    - especificacao_frontend
    - decisoes_e_auditoria
    - operacao_e_recuperacao

communication_plan:
  meetings: a_definir
  channels: a_definir
  reporting: por_marco_e_decisao_com_evidencias
  decision_log_location: docs/decisions/decision-log.md

risks_and_decisions:
  risks:
    - biometria_produtiva_nao_homologada
    - divergencia_das_rotas_de_aceite
    - integracoes_corporativas_incompletas
    - historico_e_custos_sujeitos_a_mudanca
    - ausencia_de_testes_e_segurança_atual
  decisions:
    - '2026-11-12: revisar produto/frontend no Lovable antes de exportar (DEC-BRF-001)'
  pending_decisions: [DEC-BRF-002, DEC-BRF-003, DEC-BRF-004, DEC-BRF-005, DEC-BRF-006, DEC-BRF-007, DEC-BRF-008, DEC-BRF-009, DEC-BRF-010, DEC-BRF-011, DEC-BRF-012]

handoff:
  next_documents:
    - discovery_tecnica_estrategica
    - requisitos_do_sistema
    - especificacao_funcional
    - design_system
    - especificacao_frontend
    - arquitetura_software
    - integracoes_corporativas
    - seguranca_conformidade
    - testes_qualidade
  required_before_implementation:
    - aprovar_escopo_da_fase
    - resolver_decisoes_que_afetam_fluxos
    - delimitar_o_que_pode_ser_alterado_no_Lovable
  required_before_corporate_release:
    - biometria_homologada
    - apdata_sigob_confiaveis
    - testes_e_seguranca_aprovados
    - infraestrutura_e_recuperacao_validadas
```

> **Observação:** este YAML funciona como índice operacional do brief. A descrição fundamentada, as limitações e as decisões prevalecem nas seções analíticas; os valores ainda pendentes são explicitamente identificados como tais.

## 8. Saídas esperadas e Blueprint Executivo

### 8.1 Brief Master Blueprint

| Eixo | Definição consolidada | Situação da evidência |
|---|---|---|
| **Produto** | Central de EPIs MCM, sistema corporativo interno | DECLARADO |
| **Propósito** | Unificar a jornada da solicitação à evidência de entrega e gestão | DECLARADO |
| **Problema** | Dependência de atividades manuais e dados fragmentados | DECLARADO |
| **Públicos** | TST, Almoxarife, SMS e Gestor; colaborador e administrativo sem login operacional | DECLARADO |
| **Valor** | Rastreabilidade, padronização, controle por obra e melhor informação de custos | HIPOTESE de resultado; valor esperado declarado |
| **Estado atual** | Integração parcial com frontend e backend gerenciado | RELATADO em A-01 |
| **Entrega corrente** | Documentos de produto/UX, correção frontend no Lovable e exportação | DECIDIDO quanto à sequência |
| **Objetivo operacional inicial** | Jornada principal confiável e com evidência válida | Objetivo declarado; homologação pendente |
| **Dependências essenciais** | Apdata, SIGOB, biometria e e-mail | DECLARADO; maturidade parcial reportada |
| **Riscos principais** | Legado de aceite, biometria, LGPD, historicidade, testes e integrações | RELATADO/REQUER_DECISAO |
| **Rumo técnico** | Evolução incremental com decisão posterior sobre infraestrutura | RECOMENDADO |
| **Governança** | Aprovação do escopo e das decisões por responsáveis designados | REQUER_DECISAO |

#### Diretriz de produto

**Conectar a solicitação de EPI à entrega comprovada e ao histórico auditável, preservando a continuidade do fornecimento e a segregação de dados por perfil e obra.**

#### Diretriz de experiência

**Uma operação de campo clara e recuperável:** cada usuário deve compreender status, próxima ação, motivo de erro e resultado da atividade sem depender de dados financeiros indevidos ou interpretações de estados ambíguos.

#### Diretriz técnica

**Proteger e evoluir o que já existe:** não substituir PostgreSQL, RPCs, Auth ou Storage sem comprovação de que a alternativa mantém integridade, autorização e rastreabilidade.

### 8.2 Matriz Problema → Valor → Escopo → Entregável → Destino

| ID | Problema ou oportunidade | Valor esperado | Escopo/recorte | Entregável | Critério macro de sucesso | Aprofundamento |
|---|---|---|---|---|---|---|
| BTM-01 | Solicitações dispersas e difíceis de acompanhar | Fluxo rastreável | Solicitação, estados e correção | Jornada especificada e tela validada | Pedido persiste e conserva histórico e número | Requisitos, Fluxos, Frontend |
| BTM-02 | Entrega e aceite dependentes de papel | Identidade e comprovação | Retirada única, biometria, evidência | Fluxo de entrega seguro | Sem conclusão digital sem verificação válida e exclusiva | Requisitos, Segurança, Integrações |
| BTM-03 | Obras com conectividade instável | Continuidade operacional | Contingência física e registro posterior | Procedimento e interface de contingência | Ficha física vinculada e auditável; sem biometria offline fictícia | Fluxos, Frontend, Segurança |
| BTM-04 | Substituição antecipada pouco visível | Melhor controle e análise | Periodicidade por EPI e severidade | Regras formalizadas e indicador | Classificação verificável e historicamente consistente | Discovery, Requisitos, Dados |
| BTM-05 | Custos dispersos | Informação gerencial confiável | Dados SIGOB, custos por obra/item | Dashboard com recortes autorizados | Origem de custo identificável e sem exposição aos perfis operacionais | Requisitos, Integrações, Métricas |
| BTM-06 | Validação manual de perdas e descontos | Decisões controladas | Vale Desconto e fluxo de decisão | Documento e histórico da decisão | Vale não bloqueia entrega e tem encaminhamento rastreável | Fluxos, RH/Jurídico, Integrações |
| BTM-07 | Dificuldade de comprovar histórico | Consulta e evidência | Ficha consolidada, protocolos, auditoria | Dossiê verificável | Evidências referenciadas e protegidas | Fluxos, Segurança, Documentos |
| BTM-08 | Transferências e acessos desatualizados | Acesso proporcional às obras | Vínculos Apdata e exceções SMS | Regras e sincronização confiáveis | Mudanças de obra atualizadas sem eliminar exceções manuais | Requisitos, Integrações, Segurança |
| BTM-09 | Interface com erros disfarçados de vazio | Decisão operacional correta | Loading, error, empty, paginação | Design e frontend corrigidos | Erros explícitos; consulta completa no recorte autorizado | Design System, Frontend, Qualidade |
| BTM-10 | Dependências do Cloud pouco claras | Transição segura de ambiente | Exportação, inventário e preservação | Plano de export e evolução | Sem perda de migrations, políticas e artefatos | Arquitetura, Dados, Infraestrutura |
| BTM-11 | Biometria e dados sensíveis sem homologação final | Segurança e confiança | Governança, fornecedor e antifraude | Plano de validação | Provedor e tratamento de dados aprovados | Integrações, Segurança, Qualidade |

**Regra de rastreabilidade:** cada objetivo de valor possui no mínimo um recorte, uma saída e uma condição de verificação. Os identificadores BTM são próprios deste projeto, não indicam requisitos aprovados ou tarefas implementadas.

### 8.3 Maturidade do brief

| Nível | Interpretação | Estado observado |
|---|---|---|
| 1 | Visão registrada | Atendido |
| 2 | Escopo e públicos identificados | Atendido em termos funcionais |
| 3 | Recorte de entrega e principais capacidades priorizados | **Atendido provisoriamente**; requer validação das prioridades |
| 4 | Riscos, handoffs técnicos e decisões pendentes mapeados | Atendido como mapeamento |
| 5 | Brief validado pelos responsáveis | **Não atendido** |

**Classificação documental: Nível 4 provisório (estrutura definida, aceite pendente).** A classificação não altera o Nível 4 de maturidade técnica **relatado pela auditoria**, que é outro indicador.

### 8.4 Separação entre visão, escopo, requisito, fluxo e implementação

| Camada | Tratamento nesta etapa | Próxima atividade |
|---|---|---|
| Visão | Por que existe, quem se beneficia, valor esperado | Validar com patrocinador/Produto |
| Escopo | Capacidades essenciais e limites de cada fase | Priorizar e aprovar |
| Requisito | Necessidade a ser especificada objetivamente | Identificadores, fontes, critérios de aceite e permissões |
| Fluxo | Jornada macro e exceções relevantes | Passos, estados, mensagens e cenários alternativos |
| Design/Frontend | Direção de UX, preservação e melhoria | Tokens, componentes, telas, estados e responsividade |
| Arquitetura | Inventário e decisões pendentes | Definir destino e preservação dos serviços |
| Implementação | Fora do escopo deste brief | Somente após documentação e autorização |

### 8.5 Revisão de consistência da aplicação gerada

| Risco identificado | Resposta neste brief | Situação |
|---|---|---|
| Interface confundida com operação real | Usar A-01 como relato, não comprovação de homologação | Atendido |
| Dados mockados tratados como fonte corporativa | Exigir proveniência Apdata/SIGOB | Atendido conceitualmente |
| Reescrita total sem justificativa | Exigir decisão de arquitetura e plano de preservação | Atendido |
| MVP excessivamente grande | Separar fase Lovable, piloto operacional e rollout pleno | Requer revisão de priorização |
| Segurança presumida por RLS | Exigir testes por papel e avaliação de segurança | Atendido conceitualmente |
| Decisões técnicas implícitas | Registro em log de decisões | Pendências listadas |
| Motion decorativa | Priorizar feedback útil e acessível | Não requerida como disciplina separada até nova evidência |
| IA generativa introduzida sem valor | Não incluída | Fora do escopo presente |

### 8.6 Perguntas de revisão do brief

- O valor principal é reduzir retrabalho, aumentar confiabilidade documental, melhorar custos ou combinar essas frentes? Como medir cada uma?
- Qual parte da operação MCM será piloto e quem aprova o sucesso?
- Qual é o nível mínimo de integração aceitável antes de qualquer piloto?
- O fluxo de Vale permite entrega imediata mesmo sem ciência ou resolução financeira?
- A biometria precisa funcionar em quais estações/obras e com quais critérios de disponibilidade?
- Qual entidade corporativa responde por desvios e correções históricas?
- Qual será o procedimento de acesso e recuperação após transferências de obra?

### 8.7 Sinais para capacidades especializadas

**Motion:** utilidade potencial restrita a feedback de estado, validação, espera e progresso. Não há evidência de necessidade de motion como diferencial do produto. Recomenda-se tratar no design/frontend até surgir complexidade que justifique documento separado.

**IA orquestrada:** não há chat, agentes, RAG, ferramentas inteligentes ou modelos generativos declarados no escopo. A biometria é tratada como integração de identidade especializada, não autorização para inserir IA generativa. Não se recomenda criar essa frente na fase atual.

## 9. Estrutura de conteúdo — visão de produto e execução

### 9.1 Propósito

A Central de EPIs MCM existe para **centralizar e padronizar o ciclo de fornecimento de equipamentos de proteção individual**, apoiando o trabalho do TST e do Almoxarifado, e disponibilizando evidências e informação gerencial ao SMS e aos Gestores autorizados.

O problema inicial, conforme Q-01, não é simplesmente a ausência de uma tela: inclui documentação física, fragmentação de dados, histórico pouco acessível, dificuldade para consultar periodicidade, falta de visão de custos e processos manuais para descontos e transferências entre obras.

### 9.2 Visão e proposta de valor

**Visão de produto:** ser o registro corporativo de referência para o ciclo operacional de solicitação, entrega e evidência de EPIs nas obras da MCM, com dados corporativos sincronizados e informação gerencial proporcional às permissões.

**Proposta de valor:** um fluxo único de solicitação e retirada, com comprovação de identidade e recebimento, histórico confiável, documentos verificáveis e indicadores de uso/custo que não dependam de reconciliações manuais dispersas.

**Diferenciação interna esperada:** conexão entre as atividades operacionais e os sistemas corporativos Apdata/SIGOB, preservando controle por obra e dados históricos mesmo diante de transferências.

**O que ainda precisa ser validado:** ganhos reais de tempo, qualidade das evidências, taxa de falha biométrica, consistência dos custos, adoção por perfil e redução de retrabalho.

### 9.3 Objetivos organizados por camada

| Camada | Objetivo | Como verificar no futuro | Origem |
|---|---|---|---|
| Negócio | Melhorar governança e transparência da entrega de EPIs | Indicadores de evidências e rastreabilidade | Q-01 |
| Negócio | Apoiar gestão de custos e reposições por obra | Reconciliar custo e material com SIGOB | Q-01 |
| Produto | Facilitar solicitação, devolução para correção e atendimento | Jornadas completas com estados compreensíveis | Q-01 + A-01 |
| Produto | Dar clareza de ação ao usuário diante de erro/indisponibilidade | Testes de usabilidade e recuperabilidade | A-01 |
| Técnico | Preservar modelos e transações existentes | Comparação de comportamentos e dados antes/depois | A-01 |
| Técnico | Remover ambiguidade entre aceites novos e legados | Cenários de regressão, autorização e exclusividade | A-01 + Q-01 |
| Operacional | Viabilizar atendimento com contingência segura | Registro posterior com ficha física obrigatória | Q-01 |
| Operacional | Evitar retrabalho por dados de obra e material incorretos | Conciliação e divergências monitoradas | Q-01 |
| Experiência | Padronizar tokens, tipografia, mensagens e responsividade | Inspeção de interface desktop/mobile por perfil | A-01 |
| Infraestrutura | Viabilizar exportação e futura implantação confiável | Build e restauração independentes, com checklist | E-01 + A-01 |
| Segurança | Restringir custos e dados sensíveis corretamente | Matriz de autorização e privacidade validada | Q-01 |

### 9.4 Escopo — capacidade do produto versus fase atual

#### Escopo global da solução pretendida

| Domínio | Capacidade macro | Fonte |
|---|---|---|
| Identidade e acesso | Login, papéis TST/Almoxarife/SMS/Gestor, escopo por obra e exceções controladas | Q-01 |
| Solicitações | Criar, acompanhar, devolver, corrigir, gerenciar falta de estoque e cancelar conforme regras | Q-01 |
| Atendimento | Gerar uma retirada única para solicitação multi-item e confirmar uma vez | Q-01 |
| Biometria | Cadastro de referência, verificação facial aprovada e exclusiva para retirada digital | Q-01 |
| Contingência | Ficha física assinada, preservada e vinculada posteriormente | Q-01 |
| Catálogo/periodicidade | EPI, CA, periodicidade por severidade e classificação de reposições | Q-01 |
| Financeiro | Custos por obra/colaborador/EPI, indicadores, perdas e Vale Desconto | Q-01 |
| Evidências | Fichas consolidadas, QR/protocolo, integridade e auditoria | Q-01 |
| Integrações | Apdata, SIGOB, biometria definitiva e comunicação por e-mail | Q-01 |
| Operação corporativa | Segurança, backup, ambientes, testes e governança | Q-01 |

#### Escopo **desta fase dentro do Lovable**

- Consolidar o comportamento esperado das telas e fluxos existentes, sem redefinir silenciosamente regras de negócio.
- Validar a identidade visual institucional e tornar componentes mais consistentes.
- Melhorar estados de carregamento, erro, vazio, falha de conexão, acesso negado e retorno de operações.
- Corrigir textos obsoletos (por exemplo, referências ao caminho de assinatura antigo no fluxo biométrico) quando aprovados.
- Revisar navegação e acessibilidade por perfil e em telas menores.
- Diagnosticar consulta parcial/paginação e separar o que depende de contrato ou autorização do backend.
- Realizar testes de regressão dirigidos às telas alteradas e preservar o funcionamento existente.

#### Fora do escopo de **alterações automáticas no Lovable**

- Alteração de autenticação, RLS, políticas, funções SQL, esquema de dados ou lógica financeira.
- Seleção e implementação do motor biométrico definitivo.
- Construção dos conectores Apdata e SIGOB de produção.
- Migração do banco, Auth ou Storage para ambiente próprio.
- Modificação do processo legal ou financeiro do Vale sem decisão aprovada.
- Implementação de pipelines e infraestrutura corporativa definitiva.
- Publicação ou homologação produtiva.

#### Fora do escopo global **nesta versão do produto**, salvo nova necessidade

- Plataforma SaaS para clientes externos, multiempresa ou marketplace de EPIs.
- Portal público de marketing, aquisição de leads e gestão de anúncios.
- Aplicativo mobile nativo separado, sem demanda ou validação própria.
- Assistente generativo, agentes ou automação com modelos de linguagem.
- Substituição integral de Apdata ou SIGOB por sistemas próprios.
- Cobrança/desconto automático em folha sem validação da área responsável e análise jurídica.

#### Premissas e restrições

| Natureza | Premissa/restrição | Estado |
|---|---|---|
| Fonte RH | Apdata é referência para cadastro funcional, Folhas, transferências, fotos e contatos administrativos | DECLARADO |
| Fonte material | SIGOB é referência para catálogo, CA, custos e movimentações | DECLARADO |
| Recebimento | Biometria válida é obrigatória para conclusão de retirada digital | DECLARADO |
| Escopo de custos | TST/Almoxarife sem leitura/edição de valores financeiros | DECLARADO |
| Histórico | Retiradas finalizadas e evidências não devem ser alteradas livremente | DECLARADO |
| Contingência | Sem aceites digitais/biometria offline; ficha física assinada | DECLARADO |
| Financeiro | Vale Desconto não impede fornecimento de EPI | DECLARADO; interpretação de ciência pendente |
| Plataforma | Frontend será ajustado no Lovable antes da exportação | DECIDIDO |
| Arquitetura | Backend gerenciado atual será preservado até decisão posterior | RECOMENDADO como medida de prudência |

### 9.5 Stakeholders e responsabilidades

| Parte | Participação pretendida | Responsabilidade de validação | Situação |
|---|---|---|---|
| Sponsor MCM | Direção e priorização | Aprovar objetivos, orçamento e marcos | Nome não identificado |
| Product Owner/idealizador | Proposta de produto | Validar visão e regras de negócio | Nome/cargo decisório não identificado |
| SMS | Administração, auditoria, periodicidade | Aprovar interpretação de regras e evidências de EPI | Área identificada; representante a definir |
| TST | Origem das solicitações | Validar formulários, status e devoluções | Representante a definir |
| Almoxarifado | Entrega e biometria | Validar condições de campo e contingência | Representante a definir |
| Gestão de Obra | Indicadores e decisões de Vale | Validar critérios de abono e visibilidade por obra | Representante a definir |
| TI/Engenharia MCM | Segurança, integração e evolução técnica | Auditar, implantar, integrar e monitorar | Responsável a definir |
| RH/Apdata | Informações funcionais e permissões por Folha | Validar contrato, atualização e qualidade de dados | Responsável a definir |
| SIGOB/Materiais | Catálogo, CA, custo e movimentação | Validar fonte, sincronização e conciliação | Responsável a definir |
| Jurídico/Privacidade | Proteção de dados e eventuais descontos | Aprovar fundamentos e retenção conforme aplicável | Responsável a definir |
| Fornecedor biométrico | Identificação facial | Comprovar precisão, antifraude e tratamento de referência | Provedor definitivo indefinido |
| Administrativo | Recebimento de Vales | Validar destinatário, processo e documento | Não exige login operacional |
| Colaboradores | Recebedores de EPI | Participam da confirmação de identidade | Não exigem conta da Central |

**Matriz resumida de capacidades declaradas:**

| Ação | TST | Almoxarife | SMS | Gestor |
|---|---|---|---|---|
| Criar/corrigir solicitação | Sim | Não | Sim | Não |
| Atender/concluir entrega digital | Não | Sim | Não | Não |
| Consultar histórico operacional | Sim | Sim | Sim | Não |
| Consultar custos/dashboard financeiro | Não | Não | Sim | Apenas obras autorizadas |
| Emitir ficha consolidada/auditoria | Não | Não | Sim | Não |
| Gerenciar acessos | Não | Não | Sim | Não |
| Decidir Vale Desconto | Não | Não | Consulta | Apenas obras autorizadas |

Esta é a **matriz do negócio declarada por Q-01**, não um resultado de teste das permissões efetivas.

### 9.6 Direção de experiência, design e frontend

**Princípios de experiência:**

1. **Operação primeiro:** a interface precisa facilitar a ação correta em campo, não apenas exibir informações.
2. **Status sem ambiguidade:** distinguir dado inexistente, consulta em andamento, erro, falta de permissão e desconexão.
3. **Visibilidade proporcional:** as telas e seus dados respeitam o papel e a obra; segurança real permanece responsabilidade do servidor.
4. **Rastreabilidade compreensível:** usuário deve reconhecer qual solicitação ou retirada está consultando, seu status e evidências.
5. **Contingência explícita:** não permitir que um estado offline pareça conclusão digital válida.
6. **Padrões consistentes:** componentes, tipografia, cores, estados e impressão seguem identidade institucional.
7. **Inclusão e recuperação:** navegação por teclado, foco visível, feedback textual, uso em mobile e caminhos de recuperação de erro.

**Telas existentes reportadas:** acesso, dashboard, solicitações, retiradas, detalhe, auditoria, dossiê, substituição, documentos, documento emitido, biometria, administração e verificação pública. A manutenção de todas deverá ser verificada em acesso autenticado.

**Problemas visuais reportados:** cores fixas em documentos impressos, uso não uniforme de raios, fonte declarada sem carregamento confirmado e textos biométricos que se referem a fluxos antigos. Não há aprovação para redesenho integral.

**Prioridades de melhoria de frontend:** estados explícitos de erro, paginação/consulta completa mediante análise de backend, acessibilidade, responsividade e orientação contextual para biometria/contingência. Testes de interface devem cobrir perfis e obras distintos.

### 9.7 Direção técnica e operacional inicial

A arquitetura atual reportada inclui componentes frontend e um backend gerenciado com PostgreSQL, RLS, RPCs SQL, Edge Functions e Storage. O brief orienta a **preservação e verificação** dessas estruturas, não sua substituição automática.

**Princípios técnicos de evolução:**

- Não quebrar vínculos entre colaborador, solicitação, retirada, aceite, documentos e evidências.
- Tratar a autorização por perfil e obra também no servidor.
- Preservar snapshots de contexto e valores históricos, com política formal de correção.
- Definir fonte oficial, reconciliação, idempotência e política de falha para integrações.
- Evitar registrar fotos/templates biométricos em meios não aprovados.
- Diferenciar email aceito por API, enviado e efetivamente entregue.
- Exigir testes de transação, concorrência, segurança e falha antes do rollout.
- Documentar destino de serviços gerenciados e estratégia de exportação/restauração.

**Padrão de repositório de destino:** decisão posterior, podendo incluir frontend/backend separados e serviços containerizados se tecnicamente justificável. A organização física dos diretórios não se sobrepõe à necessidade de preservar contratos e dados.

### 9.8 Entregáveis

| Fase | Entregável | Critério de aceite macro | Situação |
|---|---|---|---|
| Definição | Documentos de contexto, visão, investigação, requisitos e fluxos | Coerência com Q-01, achados documentados e decisões explicitadas | Em elaboração |
| Experiência | Padrões de interface, componentes, estados, rotas e critérios responsivos | Aprovados por responsáveis e testáveis | Pendente |
| Lovable | Frontend ajustado seletivamente e regressão verificada | Sem quebra de autenticação, permissões, pedidos e retirada | Pendente |
| Exportação | Código e dependências rastreados no GitHub MCM | Integridade e completude de export comprovadas | Pendente |
| Arquitetura | Decisão documentada de destino e preservação de dados/serviços | Aprovação da TI e plano de recuperação | Pendente |
| Integrações | Apdata, SIGOB, biometria e e-mail completos | Testes com dados autorizados, falhas e conciliação | Pendente |
| Qualidade | Testes automatizados e validação de segurança | Evidências de casos críticos e controle de acesso | Pendente |
| Operação | Ambientes, monitoramento, backup e deploy | Homologação corporativa e procedimentos de recuperação | Pendente |

### 9.9 Direção de MVP, primeira entrega e releases

**Distinção importante:** o produto atual já contém parte das capacidades. Portanto, “MVP” significa neste brief **recorte mínimo confiável para validar o ciclo de valor e operação**, não reconstruir todas as telas ou reiniciar o projeto.

#### Must have — núcleo operacional de uma primeira liberação controlada

- Autenticação e autorização eficazes para os quatro perfis, com segregação por obra e de custos.
- Solicitação multi-item, estados, correção, atendimento e retirada/aceite únicos.
- Identificação biométrica definitiva e validação vinculada à retirada digital, sem caminhos antigos capazes de contornar o requisito.
- Contingência física com evidência anexada, sem aceite digital offline.
- Histórico de entregas, CA, documentos e evidências preservados.
- Dados essenciais de colaborador/obra/material oriundos de fontes corporativas confiáveis.
- Regras de periodicidade aprovadas e valores históricos protegidos.
- Testes de fluxos críticos e segurança suficiente para o piloto autorizado.

#### Should have — necessários para o objetivo corporativo pleno, mas escalonáveis no piloto se aprovado

- Dashboards e indicadores com custos confiáveis e recortes por obra/função.
- Geração e decisão de Vales Desconto com regras e encaminhamento formalizados.
- Fichas consolidadas com validação de integridade.
- Monitoramento e reconciliação avançada das integrações.
- Paginação/filtros eficientes e aperfeiçoamento de desempenho.

**Atenção:** os itens Should constam como **parte da conclusão corporativa declarada por Q-01**. Só podem ser postergados em um **piloto formalmente limitado**, nunca silenciosamente retirados da entrega final.

#### Could have — evolução posterior sujeita a valor demonstrado

- Refinamentos adicionais dos painéis e relatórios.
- Microinterações não essenciais para clareza operacional.
- Aperfeiçoamentos de conveniência que não afetem integridade, segurança ou obrigação operacional.

#### Won't have now — fora desta versão, salvo mudança aprovada

- Módulo comercial público, campanhas, e-commerce ou SaaS multiempresa.
- Aplicativo mobile nativo independente.
- Assistente generativo ou agentes inteligentes.
- Desconto automático em folha sem processo específico validado por RH/Jurídico.

**Estratégia de release candidata, não aprovada:** validação visual no Lovable → homologação técnica independente → piloto com escopo/obra definidos → rollout progressivo. Os critérios para delimitar piloto e autorizar operação devem ser aprovados pela MCM.

## 10. Matriz de Alinhamento Estratégico

| Objetivo estratégico | Público | Problema | Capacidade | Indicador candidato | Dependência | Situação |
|---|---|---|---|---|---|---|
| Rastreabilidade de entrega | SMS, Almoxarife, TST | Evidências fragmentadas | Retirada, aceite e documentos únicos | % retiradas com evidência validada | Biometria/documentos | Declarado; meta a definir |
| Eficiência operacional | TST, Almoxarife | Retrabalho e papel | Solicitação, correção, atendimento | Tempo médio por etapa e devoluções | Usabilidade, disponibilidade | Hipótese a medir |
| Gestão de periodicidade | SMS, Gestor | Trocas antecipadas | Regras por material/severidade | % retiradas antecipadas com justificativa | Histórico de referência | Requer decisão de semântica |
| Controle financeiro | SMS, Gestor | Custos dispersos | Dashboard e SIGOB | Divergência de custos por obra | Ingestão SIGOB | Integração parcial reportada |
| Acesso adequado | TI, SMS | Transferências podem manter acesso impróprio | Apdata + exceções manuais | Divergência de acesso por obra | Integração Apdata | Integração parcial reportada |
| Continuidade da entrega | Almoxarife, colaborador | Quedas de conexão | Contingência física | % contingências documentadas | Procedimento operacional | Necessita piloto |
| Segurança e privacidade | Colaborador, TI, SMS | Dado facial sensível | Fornecedor e governança biométrica | % conformidade de controles definidos | Jurídico/Privacidade | Não validado |
| Decisão sobre perdas | Gestor, Administrativo | Vale manual | Vale, PDF, e-mail, auditoria | % Vales decididos e encaminhados | Regra de ciência e e-mail | Requer decisão |

### 10.1 Métricas de sucesso e ausência de baseline

Não foi fornecida linha de base, volume mensal, frequência média, valor consolidado, taxa de atraso ou objetivo numérico. A tabela abaixo define **indicadores candidatos**, não metas inventadas.

| Métrica | Definição preliminar | Fonte esperada | Baseline | Meta/prazo |
|---|---|---|---|---|
| Retiradas com evidência válida | Retiradas concluídas com aceite biométrico ou contingência física formal, conforme classe da entrega | Banco de retiradas e evidências | Não identificado | Aprovar com SMS |
| Tempo de atendimento | Tempo entre início e conclusão, segregado por fluxo | Eventos de solicitação/retirada | Não identificado | Medir em piloto |
| Divergência cadastral | Registros cuja obra/vínculo difere do sistema de RH | Apdata e Central | Não identificado | Definir após integração |
| Divergência de custo | Movimentos com diferenças entre fonte material e custo persistido | SIGOB e Central | Não identificado | Definir após integração |
| Antecipações identificadas | Retiradas com classificação antecipada sob versão de regra aprovada | Controle de periodicidade | Não identificado | Validar semântica primeiro |
| Documentos verificáveis | Documentos emitidos que passam por verificação de integridade | Módulo documental | Não identificado | Validar homologação |
| E-mails de Vale efetivamente entregues | Envio com evento confirmado pelo provedor, não só aceite HTTP | Provedor de e-mail | Não identificado | Definir com Administrativo |
| Erros operacionais recuperáveis | Erros com mensagem compreensível e ação de recuperação | Frontend/testes/telemetria | Não identificado | Definir após teste UX |

**Critério de medição:** estabelecer fonte, proprietário, denominador, recorte temporal, qualidade da coleta e meta antes de fixar compromissos quantitativos.

## 11. Direcionadores de execução, repositório e ambientes

### 11.1 Perguntas de arquitetura ainda em aberto

- A aplicação permanecerá no Cloud ou terá backend próprio e banco PostgreSQL administrado pela MCM?
- Como serão transportadas e mantidas em funcionamento as funções SQL, RLS, triggers, Edge Functions, Auth e Storage?
- Qual ambiente corporativo será escolhido e quem executará a operação?
- Qual estratégia de runtime, gerenciador de pacotes e router minimiza a perda de compatibilidade com o código atual?
- Quais dependências exigem disponibilidade local nas estações biométricas?
- Haverá CI/CD e isolamento entre desenvolvimento, homologação e produção? Como migrar sem alterar dados de operação?
- Qual estratégia de backup, restauração e rollback comprovará recuperação?

### 11.2 Restrições de decisão

1. Não modificar a aplicação existente apenas para adequá-la a uma árvore de pastas preferida.
2. Não tratar migração de repositório como migração concluída de banco/infraestrutura.
3. Não forçar troca de Bun para npm ou de TanStack Router para outra biblioteca antes de avaliar dependências reais.
4. Não criar backend redundante que replique regras críticas do SQL sem plano de consistência.
5. Não permitir segredos ou tokens privilegiados no navegador.
6. Não publicar o sistema fora de ambiente controlado antes da revisão de autorização, biometria e LGPD.
7. Não omitir o histórico de alterações feitas pelo Lovable durante a auditoria.

### 11.3 Situação das escolhas técnicas

| Item | Estado atual reportado | Direção posterior | Estado da decisão |
|---|---|---|---|
| Frontend | React + TanStack Start/Router + Vite | Preservar e avaliar refatoração incremental | Pendente de auditoria independente |
| Package manager | Bun e `bun.lock` | Escolher padrão considerando compatibilidade e automação | REQUER_DECISAO |
| Banco | PostgreSQL gerenciado com políticas e regras | Manter ou migrar com inventário de segurança e dados | REQUER_DECISAO |
| Backend | RPCs SQL + funções Deno + serviços gerenciados | Definir fronteiras de domínio/serviços | REQUER_DECISAO |
| Containers | Não identificados no projeto | Adotar quando houver decisão de infraestrutura independente | REQUER_DECISAO |
| Portas locais | Configuração de sandbox diferente de futuro ambiente | Definir na arquitetura e nos ambientes próprios | REQUER_DECISAO |
| Repositório | Ainda somente no Lovable | Exportar para GitHub MCM após correções | Sequência DECIDIDA |
| Segurança | RLS e restrições reportadas; testes ausentes | Avaliar efetividade por perfil/obra | PENDENTE |

## 12. Sinais de necessidades complementares

### 12.1 Integrações corporativas — necessárias

| Sistema | Finalidade | Direção de dados esperada | Estado reportado | Ponto a decidir |
|---|---|---|---|---|
| Apdata | Colaboradores, R.E., Folhas, transferências, fotos e contato administrativo | Entrada de dados RH e reconciliação de vínculos | Receptor/espelho parcial | Contrato, frequência, autorização e correção |
| SIGOB | EPI, código, descrição, CA, custos e movimentações | Ingestão e conciliação por material/retirada | Espelho parcial, sem conector completo | Origem temporal dos custos, estoque, retorno de movimentos |
| Serviço biométrico | Cadastrar e verificar identidade facial | Solicitação/resultado de verificação com evidência controlada | Adaptador parcial; serviço externo não inspecionado | Fornecedor, precisão, prova de vida, indisponibilidade e privacidade |
| Serviço corporativo de e-mail | Encaminhar Vales Desconto ao Administrativo | Envio com status e eventos de entrega | Handler de e-mail existente; entrega não comprovada | Provedor, destinatários, tratamento de falhas e eventos |

**Prioridade de investigação:** alta desde o início. Essas dependências são parte do núcleo do produto, não complementos opcionais para decidir depois que o backend estiver pronto.

**Cuidados:** identificar responsáveis, atributos, origem de verdade, classificação de dados, contratos, segurança de autenticação, falhas, idempotência, periodicidade, retentativas, monitoramento e conciliação. Nenhum contrato definitivo foi aprovado neste brief.

### 12.2 Distribuição pública, SEO e aquisição — não aplicáveis ao núcleo

A Central é um sistema interno. Não há declaração de necessidade de landing page, campanhas, tráfego pago, aquisição, funil ou conversões de marketing.

A verificação pública de documentos relatada em A-01 deve ser examinada por **segurança de exposição, privacidade e integridade**, não por marketing/SEO. Portanto, não se propõe uma frente de aquisição digital.

### 12.3 Motion e microinterações — uso pragmático

Há valor potencial em estados de espera, upload, tentativa biométrica, sincronização, conclusão e erro. Os critérios são:

- Dar informação imediata e acessível ao usuário.
- Permitir alternativa sem movimento quando exigido por acessibilidade.
- Evitar dependência de animação para transmitir resultado de identidade ou permissão.
- Manter desempenho em estações e dispositivos de campo.

Não foi identificada exigência de animações complexas, transições de marketing ou storytelling visual. Não se justifica um programa autônomo de motion nesta fase, salvo descoberta posterior.

### 12.4 IA orquestrada — não prevista

O questionário não solicita assistentes, chat inteligente, agentes, RAG, modelos de linguagem ou ferramentas de decisão automatizada. Reconhecimento biométrico é uma **integração de identidade** com riscos próprios, não evidência de que o sistema precise de orquestração de IA generativa.

Se o projeto vier a incluir IA além da biometria, a proposta exigirá justificativa de valor, dados, governança, custo, segurança e aprovação própria.

## 13. Critérios de aceite do brief

| CA | Condição | Resultado nesta versão |
|---|---|---|
| CA-01 | Nome, propósito e problema explícitos | **Atendido** |
| CA-02 | Stakeholders e usuários identificados por papel | **Atendido**; nomes a definir |
| CA-03 | Objetivos de negócio, produto e tecnologia separados | **Atendido** |
| CA-04 | Escopo global, escopo da fase Lovable e fora de escopo claros | **Atendido** |
| CA-05 | Premissas, restrições e dependências documentadas | **Atendido** |
| CA-06 | MVP/prioridades e critérios macro descritos | **Atendido provisoriamente**; priorização formal pendente |
| CA-07 | Entregáveis e fases de entrega identificados | **Atendido** |
| CA-08 | Evidência do estado atual distinta de decisão | **Atendido** |
| CA-09 | Integrações e segurança mapeadas | **Atendido conceitualmente**; confirmação técnica pendente |
| CA-10 | Experiência, responsividade e acessibilidade incluídas | **Atendido** |
| CA-11 | Hipóteses e decisões pendentes registradas | **Atendido** |
| CA-12 | Matriz de rastreabilidade Problema → Valor → Escopo → Entregável | **Atendido** |
| CA-13 | Responsáveis e metas aprovados | **PENDENTE** |
| CA-14 | Validação formal do sponsor/Produto e das áreas responsáveis | **PENDENTE** |

**Conclusão de aceite:** documento **pronto para revisão e continuidade do Discovery**, mas não considerado formalmente aprovado e não autoriza alterações de regras ou produção.

## 14. Procedimentos sugeridos de validação

Não se propõem comandos executáveis fictícios ou operações com efeitos colaterais. Os seguintes procedimentos devem orientar a revisão:

| ID | Procedimento | Evidência esperada |
|---|---|---|
| VAL-BRF-01 | Conferir objetivos e capacidade do produto com idealizador/SMS | Aprovação ou lista de divergências |
| VAL-BRF-02 | Revisar RACI simplificada com TI/Operação/Gestão | Responsáveis e aprovadores nominados |
| VAL-BRF-03 | Avaliar escopo do primeiro piloto versus conclusão corporativa | Itens Must/Should e justificativa de exceções |
| VAL-BRF-04 | Vincular cada linha da matriz BTM a próximo documento | Rastreabilidade sem lacunas |
| VAL-BRF-05 | Conferir no Lovable estados de rotas, componentes e integrações reportados | Lista de telas para ajustes seletivos |
| VAL-BRF-06 | Registrar baseline técnico e diferenças da auditoria | Histórico de alterações controlado |
| VAL-BRF-07 | Revisar pendências críticas de biometria, Vale, histórico e integrações | Log de decisões aprovado ou pendente |
| VAL-BRF-08 | Definir método de cálculo dos indicadores candidatos | Plano de medição com baseline e dono |

## 15. Boas práticas de condução

- Tratar o questionário como declaração de intenção funcional e A-01 como auditoria de plataforma ainda não verificada independentemente.
- Registrar decisões de negócio antes de solicitar mudanças que atinjam SQL, RLS, autorização, biometria ou custos.
- Preservar funções existentes com testes antes de eventual alteração estrutural.
- Distinguir piloto controlado de operação plena e de uma tela que aparenta funcionar.
- Não expor informações sensíveis em arquivos, prints, logs ou exemplos.
- Atribuir indicadores a responsáveis e fontes de dados antes de pactuar metas.
- Rever o escopo quando surgirem limitações reais dos fornecedores Apdata, SIGOB e biométrico.
- Priorizar erros compreensíveis, estados recuperáveis e compatibilidade com dispositivos de operação.
- Conservar histórico verificável das decisões e dos documentos.
- Submeter qualquer mudança jurídica ou de processo de descontos à área competente.

## 16. Estrutura neutra de documentação proposta

A organização documental pode ser ajustada quando o repositório for criado. **Nenhum caminho abaixo pressupõe arquivo já gravado no GitHub.**

```text
docs/
├── diagnosticos/
│   └── estado-atual.md
├── contexto/
│   └── fato-contexto.md
├── produto/
│   ├── brief-mestre.md
│   ├── discovery-tecnica-estrategica.md
│   ├── requisitos-sistema.md
│   └── especificacao-funcional.md
├── experiencia/
│   ├── design-system.md
│   └── frontend.md
├── integracoes/
│   ├── apdata.md
│   ├── sigob.md
│   ├── biometria.md
│   └── comunicacao.md
├── governanca/
│   ├── homologacao.md
│   └── riscos.md
└── decisions/
    └── decision-log.md
```

## 17. Handoff para as próximas definições

| Próximo documento/área | Insumos do Brief Mestre | Entrega esperada |
|---|---|---|
| **Discovery Técnica e Estratégica** | Hipóteses HIP-01 a HIP-05 do contexto, pendências DEC-BRF, dependências corporativas | Evidências de viabilidade, decisões e condições de avanço |
| **Requisitos do Sistema** | Escopo, regras declaradas, papéis, restrições, indicadores e riscos | Requisitos rastreáveis e critérios de aceite |
| **Especificação Funcional** | Jornadas macro, regra de aceite, contingência, Vale, periódico e exceções | Passos, transições, mensagens e permissões por caso |
| **Design System** | Identidade MCM, consistência, estados, acessibilidade e impressão | Tokens, componentes e normas visuais |
| **Frontend** | Rotas relatadas, estados, responsividade, permissões visuais e plano Lovable | Especificação de correção sem regressão |
| **Arquitetura** | Estado gerenciado, restrição de preservação e alternativas de destino | Decisão justificada e plano de migração/evolução |
| **Backend** | Transações críticas, autorização, históricos e legado | Fronteiras e regras de servidor após validação |
| **APIs e Contratos** | Apdata, SIGOB, biometria, e-mail e operações atuais | Contratos seguros, idempotentes e rastreáveis |
| **Banco de Dados** | PostgreSQL/RLS/migrations existentes e histórico de CA/custos | Modelo validado e estratégia de versionamento/migração |
| **Infraestrutura** | Exportação, serviços Cloud e disponibilidade de estações | Ambiente, execução, armazenamento e recuperação |
| **Segurança e Privacidade** | Perfil/obra, custos, biometria, anexos e documentos públicos | Ameaças, controles, LGPD e verificações |
| **Testes e Qualidade** | Jornadas, condições de erro, concorrência, autorização e histórico | Casos automatizados e homologação |
| **CI/CD e Observabilidade** | Necessidade de build reproduzível, logs e detecção de falha | Pipeline, healthchecks e monitoramento |
| **Documentação e Governança** | Responsáveis, critérios de aceite, artefatos e decisões | Manuais, trilhas, evidências de aprovação |
| **Métricas** | Indicadores candidatos e ausência de baseline | Dicionário de indicadores e painel validado |
| **Integrações Externas** | Fornecedores, fontes, falhas, necessidade de conciliação | Estratégia e contratos dos serviços externos |

### 17.1 Condições de entrada para ajustes de frontend no Lovable

1. Revisar telas, componentes e estados segundo os documentos de produto e experiência.
2. Classificar solicitações de alteração em **visual/UX**, **consulta/contrato**, **regra de negócio** e **segurança**.
3. Enviar para o Lovable apenas alterações aprovadas do primeiro grupo; exceções devem ser aprovadas separadamente.
4. Definir evidências de antes/depois, checklist de regressão e proibição de alterações não relacionadas.
5. Confirmar build, navegação, sessão e operações afetadas, preservando artefatos de Cloud.

### 17.2 Condições de entrada para exportação e evolução técnica

- Inventário fechado da estrutura atual, migrations, Edge Functions, Auth, Storage e políticas.
- Registro do que permanece no Cloud e do que será exportado como código; **dados gerenciados não migram automaticamente com o repositório**.
- Estratégia de não exposição de segredos, URLs privadas, anexos pessoais e configurações sensíveis.
- Checklist para comparar execução antes/depois da exportação e evitar perda de rastreabilidade.
- Planejamento de preservação, backup, rollback e ambiente de homologação antes de migrações irreversíveis.

## 18. Conclusão e próximos passos

A MCM dispõe, conforme auditoria reportada do Lovable, de uma base digital relevante para a Central de EPIs. O resultado corporativo desejado, entretanto, exige mais que a existência de páginas, SQL e arquivos: integrações confiáveis, identidade biométrica homologada, integridade histórica, autorização por obra, segurança, qualidade e operação auditável.

O **caminho de trabalho aprovado** prioriza consolidar entendimento funcional e experiência e corrigir seletivamente o frontend dentro do Lovable; em seguida, exportar o projeto para GitHub e iniciar a evolução técnica com avaliação cuidadosa dos serviços existentes.

**Decisão de avanço recomendada:** seguir para Discovery e detalhamento de requisitos **com as pendências preservadas**, sem aprovação automática de mudanças de regras, fornecedor biométrico, arquitetura ou deploy.

**Itens ainda necessários para a validação final deste brief:** identificar sponsor/PO e aprovadores; confirmar estratégia de piloto e prioridade Must/Should; levantar baseline de indicadores; resolver decisões que alteram biometria, custos históricos, ciência do Vale e legados de aceite.

**Próxima entrega documental:** Discovery Técnica e Estratégica da Central de EPIs MCM.

---

**Controle documental:** MCM-BRF-001 · versão 1.0 · 12/11/2026 · em revisão.  
**Materiais relacionados:** Diagnóstico Técnico do Estado Atual (D-01); Fato e Contexto (C-01); Questionário do Idealizador (Q-01); Auditoria Lovable (A-01).  
**Aviso:** a presente versão não substitui testes, auditoria independente, avaliação jurídica ou aprovação funcional formal.

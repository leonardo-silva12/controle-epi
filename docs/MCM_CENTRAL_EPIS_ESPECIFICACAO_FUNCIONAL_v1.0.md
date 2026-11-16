# CENTRAL DE EPIs MCM — ESPECIFICAÇÃO FUNCIONAL

> **Identificação:** MCM-FUNC-001  
> **Versão:** 1.0  
> **Data:** 12/11/2026  
> **Status:** EM REVISÃO — NÃO APROVADO PARA IMPLEMENTAÇÃO IRRESTRITA  
> **Origem:** catálogo de requisitos, questionário do idealizador, diagnóstico do Lovable, Brief Mestre e Discovery da Central de EPIs MCM  
> **Objetivo da fase:** formalizar comportamento funcional e orientar ajustes de frontend/design no Lovable; preservar regras e dados existentes  
> **Critério de interpretação:** o que é descrito como comportamento **esperado** não constitui prova de implementação nem de homologação.

## 0. Metadados, fontes e controle de versão

| Referência | Insumo | Uso e condição |
|---|---|---|
| Q-01 | Questionário do idealizador | Regras e necessidades **declaradas**, não homologadas por teste |
| A-01 | Auditoria técnica do Lovable, 12/11/2026 | Estruturas e caminhos **relatados**, ainda não conferidos independentemente |
| D-01 | Diagnóstico Técnico do Estado Atual v1.0 | Síntese técnica preliminar e achados |
| D-02 | Fato e Contexto v1.0 | Problemas, atores e hipóteses, ainda em revisão |
| D-03 | Brief Mestre v1.0 | Visão, escopo, limites, dependências e prioridades, ainda em revisão |
| D-04 | Discovery Técnica e Estratégica v1.0 | Riscos, critérios de validação e decisões pendentes |
| R-01 | Requisitos do Sistema v1.0 | **Fonte principal** dos IDs RF, RN, RX, RP, RD, RI, RNF, RO e testes candidatos |
| E-01 | Diretriz de execução do projeto | Correções controladas no Lovable antes da exportação ao GitHub da MCM |

**Responsáveis por revisão:** idealizador/Produto, SMS, TST/Almoxarifado, Gestor, TI/Segurança, RH/Apdata, SIGOB e Jurídico, conforme domínio. Nomes, assinaturas e aprovações: **NÃO IDENTIFICADOS**.

**Limites de evidência:** a auditoria não executou fluxos autenticados, biometria real, envio de e-mail, testes de concorrência, importações, restauração ou avaliação independente profunda de segurança. O status “implementado no código” não equivale a “validado ponta a ponta”.

```yaml
functional_document:
  id: MCM-FUNC-001
  version: "1.0"
  status: em_revisao
  date: "2026-11-12"
  execution_mode: lovable_existente_com_backend_gerenciado
  required_approval: [produto, sms, ti, governanca_de_dados]
  source_requirement_catalog: "R-01 / versao 1.0"
  total_functionalities: 37
  scope_lovable: apenas_ui_design_e_feedback_aprovados
  scope_post_export: regras_integracoes_api_banco_seguranca_testes
  readiness_for_unrestricted_development: false
```

## 1. Objetivo, cenário existente e estratégia de execução

A Central deve administrar solicitações, atendimento de Almoxarifado, recebimento de EPIs com comprovação, contingência física, periodicidade, acessos por obra, custos SIGOB, Vales Desconto, fichas consolidadas e auditoria. O colaborador recebedor participa da biometria, mas não precisa entrar na aplicação. O Administrativo recebe documentação de Vale sem acesso operacional.

**Ambiente observado por relato:** React 19, TanStack Start/Router, TanStack Query, PostgreSQL/Supabase gerenciado com regras SQL/RLS, Storage e duas funções Deno. Foram relatados 13 conteúdos de rota, 32 tabelas, 31 migrations, quatro buckets privados e duas funções externas em código. Esses quantitativos são alegações auditáveis, não verificação independente desta versão.

**Sequência confirmada:** definição de contexto, requisitos, funcionalidades, Design System e Frontend → correções pontuais no Lovable → testes visuais/funcionais compatíveis com o ambiente → exportação ao GitHub → decisão arquitetural e integração corporativa → segurança, qualidade e homologação. **Não reescrever backend por pressuposição de ausência.**

## 2. Glossário funcional e disciplina de documentação

| Termo | Sentido neste documento |
|---|---|
| Solicitação | Pedido de um colaborador para uma obra, com um ou vários EPIs e status próprio |
| Retirada | Registro da entrega/recebimento de um pedido; uma solicitação não deve originar mais de uma retirada efetiva comum |
| Aceite biométrico | Comprovação de recebimento digital dependente de identidade e prova de vida homologadas, exclusiva de uma retirada |
| Contingência física | Entrega por ficha física assinada em indisponibilidade, registrada posteriormente e distinguida de biometria |
| R.E. | Identificador funcional vindo do Apdata; formato definitivo deve ser validado com RH |
| Folha / obra | Contexto de vínculo funcional que condiciona acesso operacional |
| SIGOB | Fonte corporativa pretendida de catálogo, CA, custos e conciliação de materiais |
| CA | Certificado de Aprovação do EPI; deve representar o contexto da entrega no histórico |
| Vale Desconto | Registro administrativo decorrente de perda, sujeito a avaliação do Gestor; não autoriza desconto automático em folha |
| Estado *pendente de valor* | Ausência de custo oficial; não equivale a custo zero |
| Origem de acesso MANUAL | Exceção concedida pelo SMS, que não deve ser apagada por sincronização Apdata |
| Snapshot histórico | Valor/contexto capturado no momento relevante, preservado contra alteração silenciosa |
| Homologado | Verificado em cenário operacional/segurança e formalmente aprovado; inexistente por simples presença de código |

**Estados documentais:** `Draft`, `Pronta para revisão`, `Bloqueada por decisão`, `Aprovada`, `Validada`. Todas as 37 funcionalidades estão em `Draft`. `IMPLEMENTADO`, `PARCIAL` e `SIMULADO` referem-se somente ao que foi relatado na auditoria.

## 3. Functional Specification Blueprint — visão consolidada

```yaml
functional_specification_blueprint:
  project: "Central de EPIs MCM"
  version: "1.0"
  current_status: em_revisao
  origin: [Q-01, A-01, D-01, D-02, D-03, D-04, R-01]
  execution_mode: projeto_existente_no_lovable
  total_functionalities: 37
  requirements_coverage: "RF-001 a RF-037"
  critical_flows:
    - solicitacao_multitem
    - devolucao_e_correcao
    - estoque_e_atendimento
    - aceite_biometrico_exclusivo
    - contingencia_fisica
    - historico_e_periodicidade
    - apdata_acessos
    - sigob_material_custo_movimento
    - vale_decisao_e_encaminhamento
    - documentos_e_auditoria
    - offline_sem_aceite
    - consulta_financeira_por_obra
  frontend_outputs: [estados_de_tela, listas_completas, feedback_de_erros, acessibilidade, responsividade, textos_corretos]
  backend_outputs: [regras_transacionais, validacao_no_servidor, idempotencia, garantia_de_unicidade, logs]
  api_outputs: [contratos_de_consulta_e_mutacao, erros_normalizados, paginacao, integracoes]
  database_outputs: [integridade_temporal, eventos, unicidade, segregacao_por_obra, retificacoes]
  test_outputs: [matriz_de_37_cenarios_base, negativos_de_permissao, concorrencia, indisponibilidade, regressao]
  documentation_outputs: [jornadas, mensagens, trilhas, fluxo_de_contingencia, manuais_de_operacao]
  decisions_required: [biometria_legado, vale_sem_bloqueio, historico_de_prazo, custos, provedor_biometrico, arquitetura_pos_exportacao]
  release_readiness: nao_demonstrada
```

## 4. Papéis, capacidades e segregação de acesso

| Operação | TST | Almoxarife | SMS | Gestor de Obra | Colaborador recebedor |
|---|---|---|---|---|---|
| Criar/corrigir solicitação | Sim, por obra | Não | Sim | Não | Não possui login |
| Atender/devolver/registrar estoque | Não | Sim, por obra | Supervisão, não atendimento rotineiro | Não | Não |
| Cadastrar/verificar biometria e concluir retirada | Não | Sim, por obra e online | Administração/consulta, sem confirmação rotineira | Não | Participa presencialmente |
| Consultar histórico operacional | Sim, escopo autorizado | Sim, escopo autorizado | Sim | Não, conforme matriz declarada | Não |
| Visualizar custos e dashboard financeiro | **Não** | **Não** | Sim | Sim, somente obras autorizadas | Não |
| Gerenciar regras e acessos | Não | Não | Sim | Não | Não |
| Emitir documentos e auditoria | Não | Não | Sim | Não | Não |
| Consultar Vale Desconto | Não | Consulta operacional somente se política autorizar, sem custo | Sim | Sim, por obra | Não |
| Decidir abono/não abono | Não | Não | Não (consulta) | Sim, por obra | Não |
| Receber documento de Vale não abonado | Não | Não | Acompanha | Acompanha | Não; destinatário é o Administrativo |

**Regra de autoridade:** permissões de visualização não substituem RLS, validação nas funções/serviços e filtragem por obra. Acesso por URL, SDK, RPC ou parâmetros manipulados deve produzir a mesma negativa. O fallback de perfil ALMOXARIFE relatado em A-01 é um ponto de revisão, não uma regra autorizada.

## 5. Máquina de estados e invariantes transacionais

**Estados relatados no banco para solicitações:** `PENDENTE`, `AGUARDANDO_ESTOQUE`, `DEVOLVIDA_TST`, `EM_ATENDIMENTO`, `CONCLUIDA`, `CANCELADA`. A lista é evidência relatada de constraint; transições abaixo são **candidatas à validação**.
| Origem | Evento | Destino candidato | Condição principal |
|---|---|---|---|
| — | Criar solicitação válida | PENDENTE | TST/SMS, obra autorizada, itens e token válidos |
| PENDENTE | Iniciar atendimento | EM_ATENDIMENTO | Almoxarife da obra; nenhuma retirada duplicada |
| PENDENTE / estado autorizado | Registrar falta de estoque | AGUARDANDO_ESTOQUE | Motivo/itens e histórico preservados |
| AGUARDANDO_ESTOQUE | Liberar disponibilidade | PENDENTE | Fluxo de retomada indicado pelo serviço |
| PENDENTE / estado autorizado | Devolver para correção | DEVOLVIDA_TST | Justificativa obrigatória |
| DEVOLVIDA_TST | Corrigir e reenviar | PENDENTE | Mesmo ID e número, histórico de revisões |
| EM_ATENDIMENTO | Validar e confirmar entrega | CONCLUIDA | Biometria real válida, exclusiva e online; atomicidade |
| Estado elegível | Cancelar | CANCELADA | Responsável e regra de elegibilidade a aprovar |
| CONCLUIDA | Editar/cancelar comum | **Proibido** | Apenas retificação formal auditada, quando definida |

**Invariantes de domínio que exigem teste:**
- Um pedido com vários itens gera uma única retirada operacional comum, e a retirada possui no máximo um aceite efetivo.
- A mesma verificação biométrica não serve a outra retirada, nem pode ser aceita se expirada, simulada ou reprovada.
- Em condição offline, não ocorre cadastro/verificação facial nem conclusão digital; contingência física é distinta.
- A entrega necessária à segurança não pode depender da decisão de abono de Vale; o significado operacional de “ciência” ainda exige decisão.
- Entrega concluída preserva contexto histórico; alterações posteriores demandam retificação auditável.
- Status de “sem custo” e “falha ao consultar” não podem ser apresentados como R$ 0,00 legítimo.
- Perfis TST/Almoxarife não recebem custos financeiros por interface, resposta de API, relatório ou consulta direta.

## 6. Inventário funcional e matriz de cobertura

| Func. | Requisito | Nome | Prioridade | Situação técnica relatada | Fase predominante |
|---|---|---|---|---|---|
| FUNC-001 | RF-001 | Autenticação e acesso corporativo | Must | Código real reportado; fallback de ALMOXARIFE e bootstrap inconsistentes. | Lovable UI + Engenharia |
| FUNC-002 | RF-002 | Restringir operações por perfil e obra | Must | RLS e RPC relatadas; matriz de testes não executada. | Engenharia |
| FUNC-003 | RF-003 | Cadastrar solicitação de EPIs | Must | Implementado em código segundo auditoria; falta teste de integração. | Lovable UI + Engenharia |
| FUNC-004 | RF-004 | Acompanhar solicitações e estados | Must | Implementação parcial para consulta completa/feedback. | Lovable UI + Engenharia |
| FUNC-005 | RF-005 | Corrigir e reenviar devolução | Must | Código reportado; versionamento completo de itens não demonstrado. | Engenharia + UI |
| FUNC-006 | RF-006 | Iniciar atendimento no Almoxarifado | Must | Reportado implementado; concorrência não testada. | Engenharia |
| FUNC-007 | RF-007 | Registrar falta de estoque e liberação | Must | Código real reportado; estoque ainda manual. | Lovable UI + Engenharia |
| FUNC-008 | RF-008 | Devolver ao TST para correção | Must | Reportado implementado. | Lovable UI + Engenharia |
| FUNC-009 | RF-009 | Cancelar solicitação conforme estado | Must | Contrato de quem cancela ainda precisa de confirmação funcional. | Engenharia |
| FUNC-010 | RF-010 | Consultar e avaliar periodicidade | Must | Regras reais reportadas; recálculo histórico e referência anterior pendentes. | Engenharia + UI |
| FUNC-011 | RF-011 | Gerenciar periodicidade e severidade | Must | UI e tabelas reportadas; versionamento/efeito histórico pendente. | Engenharia |
| FUNC-012 | RF-012 | Cadastrar referência facial quando necessário | Must | Adapter parcial; serviço definitivo ausente. | Engenharia |
| FUNC-013 | RF-013 | Verificar identidade facial no recebimento | Must | Parcial: antifraude piloto, serviço externo não homologado. | Engenharia |
| FUNC-014 | RF-014 | Concluir retirada com único aceite | Must | Regra atual reportada, mas caminhos legados ainda executáveis. | Engenharia |
| FUNC-015 | RF-015 | Bloquear aceite digital offline | Must | UI restringe, legado permanece ativo. | Lovable UI + Engenharia |
| FUNC-016 | RF-016 | Registrar entrega física em contingência | Must | Implementação em código reportada; conferência de assinatura é manual. | Lovable UI + Engenharia |
| FUNC-017 | RF-017 | Consultar histórico operacional de retiradas | Must | Funcionalidade reportada; completude e teste por perfil pendentes. | Lovable UI + Engenharia |
| FUNC-018 | RF-018 | Preservar histórico de entrega | Must | Parcial: retiradas protegidas, derivações históricas pendentes. | Engenharia |
| FUNC-019 | RF-019 | Administrar perfis e vínculos por obra | Must | Mecanismos reportados; sincronização externa não comprovada. | Engenharia |
| FUNC-020 | RF-020 | Sincronizar colaboradores e vínculos via Apdata | Must | Receptor parcial reportado; coletor externo ausente. | Engenharia |
| FUNC-021 | RF-021 | Atualizar catálogo, CA e descrição via SIGOB | Must | Espelho reportado; ingestão real ausente. | Engenharia |
| FUNC-022 | RF-022 | Capturar custo SIGOB por entrega | Must | Parcial: custo histórico pode ser atualizado sem trilha equivalente. | Engenharia |
| FUNC-023 | RF-023 | Conciliar movimentos/estoque com SIGOB | Must | Pendente: falta conector de movimentos/saldo. | Engenharia |
| FUNC-024 | RF-024 | Exibir indicadores financeiros por obra | Must | Implementação reportada; dados dependem de SIGOB e erros podem parecer zeros. | Lovable UI + Engenharia |
| FUNC-025 | RF-025 | Comparar custos por função e obra | Should | Implementado reportado com risco de população histórica mutável. | Engenharia |
| FUNC-026 | RF-026 | Gerar Vale Desconto por perda | Must | Regras implementadas reportadas; ciência/condição de entrega conflitante. | Engenharia |
| FUNC-027 | RF-027 | Decidir abono ou não abono de Vale | Must | Parcial: ciência do Vale parece condicionar conclusão. | Engenharia |
| FUNC-028 | RF-028 | Emitir e encaminhar Vale não abonado | Must | Edge Function reportada; envio real não exercitado e gravações podem falhar silenciosamente. | Engenharia |
| FUNC-029 | RF-029 | Emitir ficha consolidada por colaborador | Must | Código reportado; PDF via impressão no navegador, sem homologação completa. | Lovable UI + Engenharia |
| FUNC-030 | RF-030 | Auditar aceites, substituições e integridade | Must | Reportado implementado; limite 500 e testes não realizados. | Lovable UI + Engenharia |
| FUNC-031 | RF-031 | Verificar documento por protocolo público | Must | Rota pública reportada; análise profunda de exposição pendente. | Lovable UI + Engenharia |
| FUNC-032 | RF-032 | Importar colaboradores sob controle | Should | Implementado reportado; atomicidade e regra de R.E. pendentes. | Lovable UI + Engenharia |
| FUNC-033 | RF-033 | Exibir status de conectividade e pendências | Must | Existência reportada; segurança, retenção e sincronização não testadas. | Lovable UI + Engenharia |
| FUNC-034 | RF-034 | Consultar dados com paginação completa | Must | GAP confirmado pelo relato; depende de APIs/RPC com paginação. | Lovable UI (condicional) + Engenharia |
| FUNC-035 | RF-035 | Apresentar falhas operacionais diferenciadas | Must | Parcial relatado; correção UI priorizada. | Lovable UI |
| FUNC-036 | RF-036 | Preservar integridade na exportação e transição | Must | Planejado; sem exportação ainda. | Transição pós-Lovable |
| FUNC-037 | RF-037 | Produzir rastreabilidade técnica e operacional | Must | Estruturas reportadas; análise independente de completude não executada. | Engenharia |

## 7. Especificação detalhada por funcionalidade

**Padrão de leitura:** as descrições abaixo são comportamento desejado/candidato. `API/RPC indicada` significa nome observado no catálogo ou relatado pela auditoria; nomes não apresentados não foram inventados. APIs finais, campos de resposta e códigos de erro exatos serão definidos na etapa de contratos. A coluna técnica diferencia correção visual no Lovable de validação de regra/servidor posterior.

### FUNC-001 — Autenticação e acesso corporativo

**Identificação:** `FUNC-001` · Fonte `RF-001` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Autenticar usuários operacionais e gerenciais com sessão controlada e mensagens claras, sem conceder privilégios por estado do frontend. **Resultado de negócio:** Entrar na Central de forma segura.

**Atores:** TST, Almoxarife, SMS, Gestor. **Pré-condições declaradas:** Conta habilitada e credenciais válidas. **Pós-condições declaradas:** Sessão associada a identidade/perfil recuperado no serviço.

**Origem da informação:** Q-01; A-01 §9. Evidência técnica indicada: `src/routes/index.tsx; src/hooks/use-sessao.ts`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Código real reportado; fallback de ALMOXARIFE e bootstrap inconsistentes.

**Tela/área:** `/`; padrão `PublicAuthLayout`. **Entidades de referência:** `profiles` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Usuário informa credenciais na tela pública e solicita entrada.
2. Serviço de autenticação valida credenciais e validade da sessão.
3. Aplicação consulta perfil ativo e escopo de obras no serviço autorizado.
4. Somente após confirmação do perfil, direciona à tela permitida e apresenta identidade da sessão.

**Fluxo alternativo `ALT-001-01`:** Sessão válida ainda existente: revalidar identidade e permissões sem conceder novo perfil.

**Fluxo de exceção `EXC-001-01`:** Credenciais inválidas, perfil inexistente/inativo ou serviço indisponível: negar acesso; nunca presumir perfil ALMOXARIFE.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível validar seu acesso. Confira seus dados ou contate a administração.”

**Rastreabilidade de regras:** RN-001, RN-002. **Permissões:** RP-001. **UX:** RX-001. **Dados:** RD-001. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-001-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `Cloud Auth / perfil`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `profiles` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-02`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-001-01` — Credenciais inválidas não iniciam sessão e mostram erro sem revelar detalhes sensíveis.
- `CA-FUNC-001-02` — Perfil ausente ou inativo não recebe privilégios operacionais nem financeiros por fallback de interface.
- `CA-FUNC-001-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-001` — Cenário principal e critérios do `RF-001`, com dados sintéticos autorizados.
- `TST-FUNC-001-ALT` — Confirmar fluxo `ALT-001-01` sem duplicar operações.
- `TST-FUNC-001-ERR` — Executar `EXC-001-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-001-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-002 — Restringir operações por perfil e obra

**Identificação:** `FUNC-002` · Fonte `RF-002` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Aplicar autorização efetiva por papel, perfil ativo e obras concedidas, em todos os recursos e consultas, independente do menu. **Resultado de negócio:** Operar somente no escopo autorizado.

**Atores:** Todos os usuários autenticados. **Pré-condições declaradas:** Sessão válida e vínculos vigentes. **Pós-condições declaradas:** Apenas ações e registros autorizados são retornados.

**Origem da informação:** Q-01; A-01 §9. Evidência técnica indicada: `RLS, tem_acesso_obra e funções financeiras relatadas`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: RLS e RPC relatadas; matriz de testes não executada.

**Tela/área:** `Todas as rotas autenticadas`; padrão `AppLayout autenticado`. **Entidades de referência:** `profiles,usuarios_obras,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Usuário autenticado solicita uma rota, lista, detalhe ou ação.
2. Aplicação informa o contexto de obra e a operação solicitada.
3. Serviço aplica verificação de perfil, obra, vínculo e escopo financeiro ao resultado e à mutação.
4. Apenas dados permitidos retornam; a navegação mostra as ações liberadas.

**Fluxo alternativo `ALT-002-01`:** Acesso manual autorizado pelo SMS pode ampliar somente a obra explicitamente concedida.

**Fluxo de exceção `EXC-002-01`:** URL alterada, obra alheia ou perfil sem privilégio: acesso negado, sem dados parciais.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Você não tem permissão para acessar esta informação.”

**Rastreabilidade de regras:** RN-002, RN-003. **Permissões:** RP-001, RP-002. **UX:** Estados de tela do padrão transversal. **Dados:** Consultar inventário existente. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** RNF-002.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-002-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RLS/tem_acesso_obra`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `Todas as rotas autenticadas` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `profiles,usuarios_obras,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-002-01` — Acesso direto por URL a recurso não autorizado retorna negativa, sem dados da obra.
- `CA-FUNC-002-02` — Alterar parâmetro de obra/identificador não amplia o acesso à consulta ou mutation.
- `CA-FUNC-002-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-002` — Cenário principal e critérios do `RF-002`, com dados sintéticos autorizados.
- `TST-FUNC-002-ALT` — Confirmar fluxo `ALT-002-01` sem duplicar operações.
- `TST-FUNC-002-ERR` — Executar `EXC-002-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-002-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-003 — Cadastrar solicitação de EPIs

**Identificação:** `FUNC-003` · Fonte `RF-003` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir que TST ou SMS crie solicitação para colaborador/obra autorizados com um ou vários itens, quantidades e motivos. **Resultado de negócio:** Solicitar materiais necessários ao trabalho.

**Atores:** TST, SMS. **Pré-condições declaradas:** Colaborador elegível, obra autorizada e catálogo acessível. **Pós-condições declaradas:** Solicitação persistida com identificador único e itens relacionados.

**Origem da informação:** Q-01; A-01 §7. Evidência técnica indicada: `src/routes/_authenticated/solicitacoes.tsx; RPC criar_solicitacao_epi`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Implementado em código segundo auditoria; falta teste de integração.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. TST ou SMS seleciona obra autorizada e colaborador válido.
2. Adiciona um ou mais EPIs do catálogo, quantidade e motivo por item.
3. Interface avalia obrigatoriedades, periodicidade informativa e confirma o resumo.
4. Serviço persiste uma solicitação e os itens sob número único e token idempotente.

**Fluxo alternativo `ALT-003-01`:** Sem conexão, quando a política permitir, registrar somente fila local claramente identificada, sem afirmar envio.

**Fluxo de exceção `EXC-003-01`:** Item inválido, obra sem acesso, duplicação não idempotente ou erro transacional: nada parcialmente confirmado.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível registrar a solicitação. Revise os itens e tente novamente.”

**Rastreabilidade de regras:** RN-004, RN-005. **Permissões:** RP-003. **UX:** RX-002. **Dados:** RD-003. **Integrações:** RI-002. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-003-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `criar_solicitacao_epi`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-003-01` — Pedido com vários EPIs é gravado com um único número; reenvio do mesmo token não gera duplicata.
- `CA-FUNC-003-02` — Itens, quantidades e motivos inválidos são rejeitados sem gravação parcial.
- `CA-FUNC-003-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-003` — Cenário principal e critérios do `RF-003`, com dados sintéticos autorizados.
- `TST-FUNC-003-ALT` — Confirmar fluxo `ALT-003-01` sem duplicar operações.
- `TST-FUNC-003-ERR` — Executar `EXC-003-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-003-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-004 — Acompanhar solicitações e estados

**Identificação:** `FUNC-004` · Fonte `RF-004` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Exibir status, número, histórico de eventos e pendências de solicitações visíveis à obra do usuário. **Resultado de negócio:** Acompanhar pedidos sem consulta manual ao almoxarifado.

**Atores:** TST, Almoxarife, SMS. **Pré-condições declaradas:** Acesso válido ao histórico operacional. **Pós-condições declaradas:** Lista e detalhe representam o estado persistente e suas transições.

**Origem da informação:** Q-01; A-01 §5. Evidência técnica indicada: `/solicitacoes; eventos e limite 500 relatados`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Implementação parcial para consulta completa/feedback.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Usuário abre a listagem das solicitações da sua obra.
2. Seleciona filtros por número, colaborador, status ou período e consulta resultados completos.
3. Sistema mostra status, data, motivo de devolução/estoque e linha de eventos disponível.
4. Usuário acessa detalhe e próximo passo permitido para seu perfil.

**Fluxo alternativo `ALT-004-01`:** Solicitação devolvida mostra motivo, autor e ação para correção; aguardando estoque mostra a dependência.

**Fluxo de exceção `EXC-004-01`:** Erro de serviço ou consulta incompleta: informar falha e oferecer tentar novamente; não exibir falso vazio.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível carregar as solicitações. Tente novamente.”

**Rastreabilidade de regras:** RN-006. **Permissões:** RP-004. **UX:** RX-003, RX-006. **Dados:** RD-003. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-004-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `consulta de solicitacoes`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-004-01` — Uma solicitação devolvida exibe motivo e próximo passo, sem perder o número.
- `CA-FUNC-004-02` — Erro de busca e limite de resultados não podem ser apresentados como lista integral vazia.
- `CA-FUNC-004-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-004` — Cenário principal e critérios do `RF-004`, com dados sintéticos autorizados.
- `TST-FUNC-004-ALT` — Confirmar fluxo `ALT-004-01` sem duplicar operações.
- `TST-FUNC-004-ERR` — Executar `EXC-004-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-004-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-005 — Corrigir e reenviar devolução

**Identificação:** `FUNC-005` · Fonte `RF-005` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao TST ou SMS corrigir pedido devolvido preservando ID, número e trilha de eventos, com histórico das alterações de itens. **Resultado de negócio:** Corrigir pendências sem recriar o processo.

**Atores:** TST, SMS. **Pré-condições declaradas:** Solicitação em DEVOLVIDA_TST e usuário autorizado. **Pós-condições declaradas:** Mesmo pedido retorna ao fluxo, com versão rastreável.

**Origem da informação:** Q-01; A-01 §8. Evidência técnica indicada: `RPC atualizar_solicitacao_epi; itens recriados`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Código reportado; versionamento completo de itens não demonstrado.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. TST ou SMS acessa solicitação no estado DEVOLVIDA_TST.
2. Consulta motivo, itens anteriores e histórico da devolução.
3. Altera somente campos permitidos, revisa itens e confirma reenviar.
4. Serviço preserva ID/número, registra diferenças e eventos e retorna ao estado autorizado.

**Fluxo alternativo `ALT-005-01`:** Se não houver alteração material, exigir confirmação ou justificar reenvio conforme política a validar.

**Fluxo de exceção `EXC-005-01`:** Estado mudou, pedido concluído ou revisão concorrente: bloquear edição sem apagar o histórico.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Esta solicitação não está disponível para correção no momento.”

**Rastreabilidade de regras:** RN-006. **Permissões:** RP-003. **UX:** Estados de tela do padrão transversal. **Dados:** RD-003, RD-004. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-005-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `atualizar_solicitacao_epi`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-005-01` — Após a correção o número não muda e ficam registrados autor, data, motivo e itens anteriores/novos.
- `CA-FUNC-005-02` — Não se altera pedido já concluído por esse fluxo.
- `CA-FUNC-005-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-005` — Cenário principal e critérios do `RF-005`, com dados sintéticos autorizados.
- `TST-FUNC-005-ALT` — Confirmar fluxo `ALT-005-01` sem duplicar operações.
- `TST-FUNC-005-ERR` — Executar `EXC-005-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-005-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-006 — Iniciar atendimento no Almoxarifado

**Identificação:** `FUNC-006` · Fonte `RF-006` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir que Almoxarife da obra inicie atendimento válido e vincule uma única retirada ao pedido. **Resultado de negócio:** Converter pedido em atendimento rastreado.

**Atores:** Almoxarife. **Pré-condições declaradas:** Pedido PENDENTE e itens aptos a atendimento. **Pós-condições declaradas:** Pedido EM_ATENDIMENTO com retirada AGUARDANDO_ACEITE.

**Origem da informação:** Q-01; A-01 §8. Evidência técnica indicada: `RPC iniciar atendimento; índice parcial único`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Reportado implementado; concorrência não testada.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,retiradas,retirada_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife autorizado seleciona pedido apto ao atendimento.
2. Confere obra, colaborador, itens e disponibilidade declarada.
3. Inicia atendimento; servidor verifica estado e unicidade de retirada por pedido.
4. Sistema registra atendimento e a retirada aguardando aceite digital.

**Fluxo alternativo `ALT-006-01`:** Se atendimento já tiver sido iniciado, abrir retirada existente sem gerar outra.

**Fluxo de exceção `EXC-006-01`:** Tentativa simultânea, obra alheia ou estado incompatível: negar segunda retirada e mostrar estado atual.

**Mensagem sugerida, sujeita a revisão de linguagem:** “O atendimento já foi iniciado ou a solicitação mudou de estado.”

**Rastreabilidade de regras:** RN-004, RN-007. **Permissões:** RP-005. **UX:** Estados de tela do padrão transversal. **Dados:** RD-005. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-006-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC iniciar atendimento`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,retiradas,retirada_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-006-01` — Dois atendimentos concorrentes não criam duas retiradas para a mesma solicitação.
- `CA-FUNC-006-02` — Usuário de outra obra ou perfil sem permissão recebe negativa.
- `CA-FUNC-006-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-006` — Cenário principal e critérios do `RF-006`, com dados sintéticos autorizados.
- `TST-FUNC-006-ALT` — Confirmar fluxo `ALT-006-01` sem duplicar operações.
- `TST-FUNC-006-ERR` — Executar `EXC-006-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-006-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-007 — Registrar falta de estoque e liberação

**Identificação:** `FUNC-007` · Fonte `RF-007` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao Almoxarife registrar itens indisponíveis, estado de espera e posterior retomada sem cancelar automaticamente a solicitação. **Resultado de negócio:** Controlar pendências por falta de EPI.

**Atores:** Almoxarife. **Pré-condições declaradas:** Pedido em etapa compatível de atendimento. **Pós-condições declaradas:** Estado AGUARDANDO_ESTOQUE com eventos; retomada autorizada.

**Origem da informação:** Q-01; A-01 §8. Evidência técnica indicada: `/solicitacoes; RPCs de estoque; saldo SIGOB não consultado`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Código real reportado; estoque ainda manual.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife identifica itens indisponíveis no pedido.
2. Registra justificativa e itens faltantes, confirma transição para AGUARDANDO_ESTOQUE.
3. Sistema mantém número e histórico, sem marcar entrega concluída.
4. Após reposição, pessoa autorizada libera o pedido para a etapa definida.

**Fluxo alternativo `ALT-007-01`:** Disponibilidade informada manualmente permanece distinta de saldo confirmado pelo SIGOB.

**Fluxo de exceção `EXC-007-01`:** Pedido concluído/cancelado ou falha de transição: não modificar estado, informar impedimento.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível atualizar o estoque deste pedido.”

**Rastreabilidade de regras:** RN-008. **Permissões:** RP-005. **UX:** RX-004. **Dados:** Consultar inventário existente. **Integrações:** RI-003. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-007-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPCs de estoque`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-007-01` — Registrar falta de estoque mantém pedido e número; não conclui retirada.
- `CA-FUNC-007-02` — Após liberação, pedido retorna à etapa prevista sem perder o histórico.
- `CA-FUNC-007-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-007` — Cenário principal e critérios do `RF-007`, com dados sintéticos autorizados.
- `TST-FUNC-007-ALT` — Confirmar fluxo `ALT-007-01` sem duplicar operações.
- `TST-FUNC-007-ERR` — Executar `EXC-007-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-007-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-008 — Devolver ao TST para correção

**Identificação:** `FUNC-008` · Fonte `RF-008` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao Almoxarife devolver solicitação com justificativa, sem apagar sua identificação ou eventos. **Resultado de negócio:** Solicitar ajuste formalmente.

**Atores:** Almoxarife. **Pré-condições declaradas:** Pedido em estado que aceite devolução. **Pós-condições declaradas:** Pedido DEVOLVIDA_TST e motivo registrado.

**Origem da informação:** Q-01; A-01 §8. Evidência técnica indicada: `/solicitacoes; RPC de devolução`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Reportado implementado.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife acessa solicitação passível de devolução.
2. Informa justificativa legível e específica para correção.
3. Servidor registra evento, autoria e estado DEVOLVIDA_TST preservando número.
4. TST visualiza pendência e caminho para editar e reenviar.

**Fluxo alternativo `ALT-008-01`:** Justificativa pode indicar item, quantidade ou informação do colaborador a corrigir.

**Fluxo de exceção `EXC-008-01`:** Justificativa vazia ou estado incompatível: impedir devolução, sem alterar pedido.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Informe o motivo da devolução para continuar.”

**Rastreabilidade de regras:** RN-006. **Permissões:** RP-005. **UX:** RX-004. **Dados:** Consultar inventário existente. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-008-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC devolucao`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-008-01` — Devolução exige justificativa e mantém identificador original.
- `CA-FUNC-008-02` — A tela do TST apresenta motivo, conteúdo e orientação de correção.
- `CA-FUNC-008-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-008` — Cenário principal e critérios do `RF-008`, com dados sintéticos autorizados.
- `TST-FUNC-008-ALT` — Confirmar fluxo `ALT-008-01` sem duplicar operações.
- `TST-FUNC-008-ERR` — Executar `EXC-008-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-008-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-009 — Cancelar solicitação conforme estado

**Identificação:** `FUNC-009` · Fonte `RF-009` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir cancelamento apenas a usuário autorizado, em estados permitidos, com trilha de auditoria e sem excluir pedido concluído. **Resultado de negócio:** Encerrar pedidos inadequados sem apagar evidências.

**Atores:** TST/SMS conforme regra de autorização a validar. **Pré-condições declaradas:** Solicitação cancelável e perfil/obra elegíveis. **Pós-condições declaradas:** Estado CANCELADA com autor, motivo e data.

**Origem da informação:** Q-01; A-01 §8. Evidência técnica indicada: `Constraint de estados e RPC de cancelar`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Contrato de quem cancela ainda precisa de confirmação funcional.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,solicitacao_epi_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Pessoa autorizada solicita cancelamento de pedido.
2. Aplicação mostra status, consequências e confirmação explícita.
3. Servidor confere papel, obra e conjunto de estados canceláveis aprovado.
4. Se permitido, grava CANCELADA com motivo, data e responsável.

**Fluxo alternativo `ALT-009-01`:** Quando cancelamento não for autorizado, orientar a usar devolução, espera ou fluxo administrativo aprovado.

**Fluxo de exceção `EXC-009-01`:** Pedido CONCLUIDA ou retirada irreversível: impedir exclusão/cancelamento comum.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Este pedido não pode ser cancelado no estado atual.”

**Rastreabilidade de regras:** RN-009. **Permissões:** RP-006. **UX:** Estados de tela do padrão transversal. **Dados:** RD-004. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-009-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC cancelar`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,solicitacao_epi_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-11`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-009-01` — Pedido concluído não é alterado para cancelado por operação comum.
- `CA-FUNC-009-02` — Tentativa de cancelar pedido incompatível é recusada sem efeito colateral.
- `CA-FUNC-009-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-009` — Cenário principal e critérios do `RF-009`, com dados sintéticos autorizados.
- `TST-FUNC-009-ALT` — Confirmar fluxo `ALT-009-01` sem duplicar operações.
- `TST-FUNC-009-ERR` — Executar `EXC-009-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-009-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-010 — Consultar e avaliar periodicidade

**Identificação:** `FUNC-010` · Fonte `RF-010` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Exibir prazo e condição de substituição por código de EPI e severidade da obra, com justificativa em caso de antecipação. **Resultado de negócio:** Evitar reposições fora da regra sem impedir necessidades de segurança.

**Atores:** TST, Almoxarife, SMS. **Pré-condições declaradas:** Cadastro de EPI, parâmetros de severidade e histórico disponíveis. **Pós-condições declaradas:** Classificação explicável e contextualizada no momento da decisão.

**Origem da informação:** Q-01; A-01 §§7–8. Evidência técnica indicada: `epi_periodicidades; avaliar_periodicidade_epi`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Regras reais reportadas; recálculo histórico e referência anterior pendentes.

**Tela/área:** `/solicitacoes, /admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `epi_periodicidades,retirada_item_controle` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Operador seleciona colaborador, obra, EPI e motivo de reposição.
2. Sistema consulta regra de periodicidade associada à severidade da obra.
3. Exibe prazo-base, referência anterior e eventual indicador de antecipação.
4. Caso permitido, coleta justificativa e prossegue sem reclassificar entregas passadas.

**Fluxo alternativo `ALT-010-01`:** Sem entrega anterior válida, mostrar ausência de referência, não inventar prazo retroativo.

**Fluxo de exceção `EXC-010-01`:** Regra ausente, vencimento ambíguo ou conceito de retirada anterior não aprovado: sinalizar pendência sem aprovação tácita.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível confirmar o prazo de reposição deste EPI.”

**Rastreabilidade de regras:** RN-010, RN-011. **Permissões:** RP-003. **UX:** RX-005. **Dados:** RD-006. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-010-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `avaliar_periodicidade_epi`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes, /admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `epi_periodicidades,retirada_item_controle` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-03, DEC-REQ-04`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-010-01` — Alerta de antecipação informa critério e permite seguir somente conforme regra aprovada.
- `CA-FUNC-010-02` — Alterar periodicidade após entrega não muda silenciosamente a classificação histórica registrada.
- `CA-FUNC-010-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-010` — Cenário principal e critérios do `RF-010`, com dados sintéticos autorizados.
- `TST-FUNC-010-ALT` — Confirmar fluxo `ALT-010-01` sem duplicar operações.
- `TST-FUNC-010-ERR` — Executar `EXC-010-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-010-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-011 — Gerenciar periodicidade e severidade

**Identificação:** `FUNC-011` · Fonte `RF-011` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao SMS administrar parâmetros de periodicidade e severidade sob validação e trilha, sem alteração retroativa silenciosa. **Resultado de negócio:** Manter regras corporativas auditáveis.

**Atores:** SMS. **Pré-condições declaradas:** Admin autorizado; parâmetros em faixa válida. **Pós-condições declaradas:** Nova configuração válida e histórico de mudança consultável.

**Origem da informação:** Q-01; A-01 §7. Evidência técnica indicada: `/admin; epi_periodicidades`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: UI e tabelas reportadas; versionamento/efeito histórico pendente.

**Tela/área:** `/admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `epi_periodicidades,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS abre configuração de EPIs e severidade por obra.
2. Consulta regra atual, origem e histórico disponível.
3. Edita parâmetros autorizados com vigência e justificativa, conforme decisão de histórico.
4. Serviço valida e registra quem alterou, quando, valor anterior e posterior.

**Fluxo alternativo `ALT-011-01`:** Pré-visualizar efeito da regra sobre solicitações futuras antes de confirmar.

**Fluxo de exceção `EXC-011-01`:** Parâmetro inválido ou tentativa de reescrever classificações históricas sem decisão: bloquear operação.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Esta alteração precisa ser revisada antes de entrar em vigor.”

**Rastreabilidade de regras:** RN-010, RN-011. **Permissões:** RP-010. **UX:** Estados de tela do padrão transversal. **Dados:** RD-006. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-011-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC admin de regras`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `epi_periodicidades,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-03`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-011-01` — Usuário operacional não consegue alterar períodos ou severidade.
- `CA-FUNC-011-02` — Toda mudança registra valores anterior/novo, autor e vigência quando definida.
- `CA-FUNC-011-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-011` — Cenário principal e critérios do `RF-011`, com dados sintéticos autorizados.
- `TST-FUNC-011-ALT` — Confirmar fluxo `ALT-011-01` sem duplicar operações.
- `TST-FUNC-011-ERR` — Executar `EXC-011-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-011-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-012 — Cadastrar referência facial quando necessário

**Identificação:** `FUNC-012` · Fonte `RF-012` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir cadastro presencial controlado pelo Almoxarife quando não houver foto apta do Apdata, com validação e política de dados. **Resultado de negócio:** Habilitar reconhecimento facial legítimo.

**Atores:** Almoxarife (operação); SMS (governança). **Pré-condições declaradas:** Colaborador identificado; serviço biométrico autorizado e disponível. **Pós-condições declaradas:** Referência vinculada à identidade com evidência e tratamento de dados apropriados.

**Origem da informação:** Q-01; A-01 §13. Evidência técnica indicada: `biometria-piloto.tsx; biometria-local.ts`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Adapter parcial; serviço definitivo ausente.

**Tela/área:** `/retiradas/$retiradaId, /biometria`; padrão `AppLayout autenticado`. **Entidades de referência:** `biometria_cadastros,colaboradores` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife verifica necessidade de cadastro facial e autorização aplicável.
2. Sistema consulta disponibilidade do serviço biométrico e referência vigente.
3. Quando necessário, orienta captura presencial e encaminha ao motor homologado.
4. Registra apenas prova/metadados permitidos e resultado verdadeiro da operação.

**Fluxo alternativo `ALT-012-01`:** Se fotografia do Apdata apta e autorizado o uso, aplicar fluxo de provisionamento definido; não prometer reconhecimento sem confirmação.

**Fluxo de exceção `EXC-012-01`:** Câmera/motor indisponível, falta de autorização ou falha de cadastro: impedir falso sucesso e orientar contingência física se houver entrega.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível cadastrar a referência facial. Verifique o dispositivo e o serviço.”

**Rastreabilidade de regras:** RN-012, RN-013. **Permissões:** RP-007. **UX:** RX-007. **Dados:** RD-008. **Integrações:** RI-005. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-012-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `POST /v1/cadastrar (local)`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/retiradas/$retiradaId, /biometria` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `biometria_cadastros,colaboradores` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-01, DEC-REQ-10`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-012-01` — Sem foto válida do Apdata, o fluxo indica cadastro presencial e não simula reconhecimento concluído.
- `CA-FUNC-012-02` — Indisponibilidade do motor ou falta de autorização impede cadastro sem registrar falso sucesso.
- `CA-FUNC-012-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-012` — Cenário principal e critérios do `RF-012`, com dados sintéticos autorizados.
- `TST-FUNC-012-ALT` — Confirmar fluxo `ALT-012-01` sem duplicar operações.
- `TST-FUNC-012-ERR` — Executar `EXC-012-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-012-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-013 — Verificar identidade facial no recebimento

**Identificação:** `FUNC-013` · Fonte `RF-013` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Exigir reconhecimento facial aprovado com prova de vida conforme política homologada, associado especificamente à retirada corrente. **Resultado de negócio:** Comprovar identidade antes da confirmação digital.

**Atores:** Almoxarife e colaborador recebedor. **Pré-condições declaradas:** Retirada AGUARDANDO_ACEITE; motor e conexão disponíveis. **Pós-condições declaradas:** Verificação identificada, válida e vinculada à retirada.

**Origem da informação:** Q-01; A-01 §§7,11,13. Evidência técnica indicada: `biometria-real/index.ts; biometria-provider.ts`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Parcial: antifraude piloto, serviço externo não homologado.

**Tela/área:** `/retiradas/$retiradaId`; padrão `AppLayout autenticado`. **Entidades de referência:** `biometria_verificacoes,biometria_vinculos_aceite` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife abre retirada elegível e aciona verificação biométrica online.
2. Câmera e motor produzem resultado vinculado à pessoa e retirada específica.
3. Serviço valida provedor, integridade da resposta, expiração, identidade e prova de vida homologada.
4. Se aprovado, apresenta confirmação verificável apta ao registro do aceite.

**Fluxo alternativo `ALT-013-01`:** Rejeição permite nova tentativa controlada conforme política do motor, sem reaproveitar evidência antiga.

**Fluxo de exceção `EXC-013-01`:** Demonstração, fraude suspeita, prova de vida ausente, expiração, colaborador divergente ou serviço indisponível: não aprovar.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Identidade não validada. A retirada digital não pode ser concluída.”

**Rastreabilidade de regras:** RN-012, RN-014. **Permissões:** RP-007. **UX:** Estados de tela do padrão transversal. **Dados:** RD-008. **Integrações:** RI-005. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-013-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `POST /v1/verificar (local), biometria-real`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/retiradas/$retiradaId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `biometria_verificacoes,biometria_vinculos_aceite` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-01, DEC-REQ-10`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-013-01` — Reconhecimento negado, expirado, de outra retirada ou com fraude suspeita não permite concluir.
- `CA-FUNC-013-02` — Modo demonstração nunca é aceito como prova real de identidade.
- `CA-FUNC-013-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-013` — Cenário principal e critérios do `RF-013`, com dados sintéticos autorizados.
- `TST-FUNC-013-ALT` — Confirmar fluxo `ALT-013-01` sem duplicar operações.
- `TST-FUNC-013-ERR` — Executar `EXC-013-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-013-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-014 — Concluir retirada com único aceite

**Identificação:** `FUNC-014` · Fonte `RF-014` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Registrar uma única retirada por solicitação e um único aceite por retirada, atrelado à biometria válida não reutilizável, com itens, hora e responsável. **Resultado de negócio:** Concluir entrega digital com evidência única.

**Atores:** Almoxarife. **Pré-condições declaradas:** Verificação real aprovada para retirada corrente e itens conferidos. **Pós-condições declaradas:** Retirada CONCLUIDA, aceite imutável e eventos de entrega.

**Origem da informação:** Q-01; A-01 §§8,12,17. Evidência técnica indicada: `aceites_epi.retirada_id UNIQUE; registrar_recebimento_epi_biometrico; RPCs antigas`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Regra atual reportada, mas caminhos legados ainda executáveis.

**Tela/área:** `/retiradas/$retiradaId`; padrão `AppLayout autenticado`. **Entidades de referência:** `retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Almoxarife confirma os itens da retirada pendente.
2. Sistema verifica que existe biometria real aprovada, válida e exclusiva daquela retirada.
3. Servidor registra o aceite e conclui a retirada atomicamente e com unicidade.
4. Exibe número, data/hora, responsável e protocolo de comprovação.

**Fluxo alternativo `ALT-014-01`:** Reenvio por latência ou clique duplo deve retornar o mesmo resultado, nunca gerar segunda entrega.

**Fluxo de exceção `EXC-014-01`:** Aceite duplicado, evidência usada, expirada, origem demo ou caminho legado: rejeitar nova conclusão sem efeitos colaterais.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível concluir o recebimento digital. Confira a validação biométrica.”

**Rastreabilidade de regras:** RN-004, RN-014, RN-015. **Permissões:** RP-007. **UX:** Estados de tela do padrão transversal. **Dados:** RD-005, RD-007, RD-008. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-014-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `registrar_recebimento_epi_biometrico`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/retiradas/$retiradaId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-01`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-014-01` — Repetir a confirmação não cria segundo aceite ou retirada.
- `CA-FUNC-014-02` — API/RPC antiga ou caminho offline não permite concluir nova entrega contrariando a regra biométrica.
- `CA-FUNC-014-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-014` — Cenário principal e critérios do `RF-014`, com dados sintéticos autorizados.
- `TST-FUNC-014-ALT` — Confirmar fluxo `ALT-014-01` sem duplicar operações.
- `TST-FUNC-014-ERR` — Executar `EXC-014-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-014-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-015 — Bloquear aceite digital offline

**Identificação:** `FUNC-015` · Fonte `RF-015` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir preparação/consulta e eventualmente fila de solicitações offline conforme política, mas proibir validação facial e conclusão digital sem conexão. **Resultado de negócio:** Não produzir aceitações digitais sem validação real.

**Atores:** TST, Almoxarife. **Pré-condições declaradas:** Conexão indisponível ou sessão local válida. **Pós-condições declaradas:** UI explica limitações; nenhuma retirada digital é concluída offline.

**Origem da informação:** Q-01; A-01 §§7,15,17. Evidência técnica indicada: `offline-status.tsx; sincronizacao-offline.ts`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: UI restringe, legado permanece ativo.

**Tela/área:** `/solicitacoes, /retiradas/$retiradaId`; padrão `AppLayout autenticado`. **Entidades de referência:** `preparacoes_offline,retiradas,aceites_epi` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Sistema identifica perda de conexão e exibe modo offline.
2. Disponibiliza somente consulta/preparação local previamente autorizada e solicitação enfileirada permitida.
3. Desabilita cadastro, validação biométrica e conclusão digital de retirada.
4. Ao reconectar, sincroniza apenas operações explicitamente permitidas, com resultado por item.

**Fluxo alternativo `ALT-015-01`:** Entrega urgente pode seguir o processo de contingência física assinada e registro posterior.

**Fluxo de exceção `EXC-015-01`:** Fila legada de aceite ou tentativa de confirmação offline: não reprocessar como novo aceite digital.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Sem conexão: recebimentos digitais exigem validação biométrica online.”

**Rastreabilidade de regras:** RN-015, RN-016. **Permissões:** RP-007. **UX:** RX-008. **Dados:** RD-009. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-015-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `sincronizacao-offline (legado sob revisão)`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes, /retiradas/$retiradaId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `preparacoes_offline,retiradas,aceites_epi` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-01`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-015-01` — Offline não habilita botão de confirmação biométrica ou digital.
- `CA-FUNC-015-02` — Fila legada de aceites não é reprocessada para criar nova entrega digital fora da política.
- `CA-FUNC-015-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-015` — Cenário principal e critérios do `RF-015`, com dados sintéticos autorizados.
- `TST-FUNC-015-ALT` — Confirmar fluxo `ALT-015-01` sem duplicar operações.
- `TST-FUNC-015-ERR` — Executar `EXC-015-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-015-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-016 — Registrar entrega física em contingência

**Identificação:** `FUNC-016` · Fonte `RF-016` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir registrar posteriormente entrega feita em ficha física assinada, com dados de data real, itens, responsável e anexo, sem fingir validação biométrica. **Resultado de negócio:** Regularizar operação em obras sem conectividade.

**Atores:** Almoxarife. **Pré-condições declaradas:** Conexão restaurada; ficha assinada disponível. **Pós-condições declaradas:** Movimento de contingência persistido, anexo vinculado e auditável.

**Origem da informação:** Q-01; A-01 §§7,12. Evidência técnica indicada: `registrar_contingencia_epi; contingencia_documentos`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Implementação em código reportada; conferência de assinatura é manual.

**Tela/área:** `/solicitacoes`; padrão `AppLayout autenticado`. **Entidades de referência:** `contingencia_documentos,retiradas,solicitacoes_epi` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Após entrega física autorizada, Almoxarife acessa registro posterior de contingência.
2. Informa colaborador, obra, data real, itens, responsável e motivo da contingência.
3. Anexa ficha física, cuja assinatura deve ter sido conferida por pessoa responsável.
4. Servidor valida arquivo e dados, associa evidência privada e registra origem física distinta de biometria.

**Fluxo alternativo `ALT-016-01`:** Antes do registro final, permitir revisão de campos e conferência humana do documento.

**Fluxo de exceção `EXC-016-01`:** Arquivo ausente/incompatível, dados inválidos ou obra sem acesso: rejeitar registro e não simular assinatura.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Anexe a ficha física assinada e confira os dados da entrega.”

**Rastreabilidade de regras:** RN-016, RN-017. **Permissões:** RP-008. **UX:** RX-009. **Dados:** RD-009. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-016-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `registrar_contingencia_epi`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `contingencia_documentos,retiradas,solicitacoes_epi` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-016-01` — Sem anexo obrigatório ou data/item inválidos, registro é recusado.
- `CA-FUNC-016-02` — Documento possui acesso restrito e referência verificável, com distinção explícita de entrega física.
- `CA-FUNC-016-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-016` — Cenário principal e critérios do `RF-016`, com dados sintéticos autorizados.
- `TST-FUNC-016-ALT` — Confirmar fluxo `ALT-016-01` sem duplicar operações.
- `TST-FUNC-016-ERR` — Executar `EXC-016-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-016-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-017 — Consultar histórico operacional de retiradas

**Identificação:** `FUNC-017` · Fonte `RF-017` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Exibir entregas do colaborador e da obra com dados históricos e sem exposição de custos aos perfis operacionais. **Resultado de negócio:** Localizar comprovações de fornecimento.

**Atores:** TST, Almoxarife, SMS. **Pré-condições declaradas:** Usuário autenticado e obra autorizada. **Pós-condições declaradas:** Histórico consultável, filtrável e completo no recorte.

**Origem da informação:** Q-01; A-01 §5. Evidência técnica indicada: `/retiradas; limite 500`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Funcionalidade reportada; completude e teste por perfil pendentes.

**Tela/área:** `/retiradas, /retiradas/$retiradaId`; padrão `AppLayout autenticado`. **Entidades de referência:** `retiradas,retirada_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Usuário autorizado acessa histórico de retiradas da obra.
2. Aplica filtros por período, pessoa, EPI e status.
3. Sistema consulta todo o conjunto autorizado com paginação e mostra itens e origem de aceite.
4. Ao abrir detalhe, exibe eventos e evidências permitidas sem campos financeiros ao operacional.

**Fluxo alternativo `ALT-017-01`:** Histórico do colaborador transferido deve respeitar a regra de consulta histórica, ainda em definição.

**Fluxo de exceção `EXC-017-01`:** Registro de outra obra, busca truncada ou falha de consulta: negar dados ou informar indisponibilidade.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível consultar o histórico completo.”

**Rastreabilidade de regras:** RN-002, RN-018. **Permissões:** RP-004. **UX:** RX-006. **Dados:** RD-005. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-017-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `consulta retiradas`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/retiradas, /retiradas/$retiradaId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retiradas,retirada_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-017-01` — Uma entrega antiga além dos primeiros 500 registros continua localizável.
- `CA-FUNC-017-02` — TST/Almoxarife não recebem campos de custo nem por exportação/consulta direta.
- `CA-FUNC-017-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-017` — Cenário principal e critérios do `RF-017`, com dados sintéticos autorizados.
- `TST-FUNC-017-ALT` — Confirmar fluxo `ALT-017-01` sem duplicar operações.
- `TST-FUNC-017-ERR` — Executar `EXC-017-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-017-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-018 — Preservar histórico de entrega

**Identificação:** `FUNC-018` · Fonte `RF-018` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Proteger dados de entrega, CA, custo, obra/função e regra vigente no momento da retirada, admitindo somente retificações auditáveis aprovadas. **Resultado de negócio:** Manter trilha confiável ao longo do tempo.

**Atores:** SMS, gestores, auditores autorizados. **Pré-condições declaradas:** Entrega concluída e referências oficiais capturadas. **Pós-condições declaradas:** Evidência histórica íntegra, com alterações de correção versionadas quando aplicáveis.

**Origem da informação:** Q-01; A-01 §§12,17. Evidência técnica indicada: `triggers de imutabilidade; custo e controle recalculáveis`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Parcial: retiradas protegidas, derivações históricas pendentes.

**Tela/área:** `/auditoria, /documentos`; padrão `AppLayout autenticado`. **Entidades de referência:** `retiradas,retirada_item_controle,retirada_item_custos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS consulta retirada concluída ou documento histórico.
2. Sistema apresenta dados originais da época: obra, função, CA, regra aplicada e custos permitidos.
3. Mudança de cadastro, severidade ou catálogo não altera snapshots históricos silenciosamente.
4. Retificação excepcional, se aprovada, cria evento e versão sem destruir evidência original.

**Fluxo alternativo `ALT-018-01`:** Consulta poderá mostrar valor atual lado a lado com referência histórica, desde que ambos estejam identificados.

**Fluxo de exceção `EXC-018-01`:** Edição direta de registro concluído ou de custo sem trilha/justificativa: negar operação.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Registro histórico protegido. Utilize o procedimento de retificação autorizado.”

**Rastreabilidade de regras:** RN-011, RN-018, RN-019. **Permissões:** RP-009. **UX:** Estados de tela do padrão transversal. **Dados:** RD-005, RD-006, RD-010. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-018-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `triggers SQL; contratos de retificacao pendentes`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/auditoria, /documentos` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retiradas,retirada_item_controle,retirada_item_custos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-03, DEC-REQ-05, DEC-REQ-06`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-018-01` — Mudança posterior de severidade, função ou custo não sobrescreve silenciosamente o estado histórico.
- `CA-FUNC-018-02` — Tentativa de edição comum de retirada concluída é rejeitada e registrada quando aplicável.
- `CA-FUNC-018-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-018` — Cenário principal e critérios do `RF-018`, com dados sintéticos autorizados.
- `TST-FUNC-018-ALT` — Confirmar fluxo `ALT-018-01` sem duplicar operações.
- `TST-FUNC-018-ERR` — Executar `EXC-018-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-018-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-019 — Administrar perfis e vínculos por obra

**Identificação:** `FUNC-019` · Fonte `RF-019` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao SMS conceder, suspender e consultar perfis, obras autorizadas e exceções manuais sem conceder automaticamente direitos financeiros. **Resultado de negócio:** Controlar quem acessa cada operação.

**Atores:** SMS. **Pré-condições declaradas:** Administrador autorizado e usuário válido. **Pós-condições declaradas:** Configuração persistida com origem, autor e histórico.

**Origem da informação:** Q-01; A-01 §§7,9. Evidência técnica indicada: `/admin; usuarios_obras origem_acesso`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Mecanismos reportados; sincronização externa não comprovada.

**Tela/área:** `/admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `profiles,usuarios_obras,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS acessa administração de usuários, perfis e obras.
2. Consulta situação funcional, vínculos automáticos e exceções manuais por origem.
3. Concede, modifica ou suspende somente permissões autorizadas e justificadas.
4. Sistema registra ator, vigência, origem e efeito, mantendo isolamento por obra.

**Fluxo alternativo `ALT-019-01`:** Acesso MANUAL explicitamente concedido continua após sincronização APDATA, salvo revogação autorizada.

**Fluxo de exceção `EXC-019-01`:** Tentativa de escalada por perfil operacional ou alteração sem autorização: negar e registrar.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Você não tem permissão para alterar estes acessos.”

**Rastreabilidade de regras:** RN-002, RN-020. **Permissões:** RP-010. **UX:** Estados de tela do padrão transversal. **Dados:** RD-001, RD-002. **Integrações:** RI-001. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-019-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `admin/RLS`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `profiles,usuarios_obras,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-019-01` — Adicionar exceção manual não é apagado por sincronização Apdata.
- `CA-FUNC-019-02` — Usuário fora do SMS não consegue atribuir acesso administrativo ou outra obra.
- `CA-FUNC-019-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-019` — Cenário principal e critérios do `RF-019`, com dados sintéticos autorizados.
- `TST-FUNC-019-ALT` — Confirmar fluxo `ALT-019-01` sem duplicar operações.
- `TST-FUNC-019-ERR` — Executar `EXC-019-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-019-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-020 — Sincronizar colaboradores e vínculos via Apdata

**Identificação:** `FUNC-020` · Fonte `RF-020` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Consumir dados oficiais de colaborador, R.E., lotação/Folha, obra, transferências e situação de vínculo com idempotência e conciliação. **Resultado de negócio:** Evitar acesso e cadastro desatualizados.

**Atores:** TI/integrador; SMS como destinatário da conferência. **Pré-condições declaradas:** Contrato/credenciais autorizados e origem Apdata disponível. **Pós-condições declaradas:** Espelho consistente com logs e exceções preservadas.

**Origem da informação:** Q-01; A-01 §13. Evidência técnica indicada: `sincronizar_acessos_apdata; INTEGRACAO-APDATA.md`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Receptor parcial reportado; coletor externo ausente.

**Tela/área:** `/admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `colaboradores,usuarios_obras,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Integrador autorizado coleta dados oficiais conforme contrato Apdata aprovado.
2. Valida identidade por R.E., Folha/obra, função, situação e vínculos.
3. Processa lote idempotente, atualizando acessos da origem APDATA e preservando MANUAL.
4. Registra resumo de inclusão, alteração, rejeição e conciliação.

**Fluxo alternativo `ALT-020-01`:** Foto ausente/indisponível aciona alternativa presencial de cadastro facial somente quando necessária.

**Fluxo de exceção `EXC-020-01`:** Contrato inválido, lote parcialmente rejeitado ou indisponibilidade externa: registrar pendência e não revogar acessos indiscriminadamente.

**Mensagem sugerida, sujeita a revisão de linguagem:** “A atualização de vínculos não foi concluída; verifique as pendências.”

**Rastreabilidade de regras:** RN-003, RN-020. **Permissões:** RP-010. **UX:** Estados de tela do padrão transversal. **Dados:** RD-001, RD-002. **Integrações:** RI-001. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-020-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `sincronizar_acessos_apdata (receptor)`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `colaboradores,usuarios_obras,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-08`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-020-01` — Transferência atualiza acessos derivados da Folha sem remover vínculos MANUAL.
- `CA-FUNC-020-02` — Reprocessamento do mesmo lote não duplica colaborador, obra ou vínculo.
- `CA-FUNC-020-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-020` — Cenário principal e critérios do `RF-020`, com dados sintéticos autorizados.
- `TST-FUNC-020-ALT` — Confirmar fluxo `ALT-020-01` sem duplicar operações.
- `TST-FUNC-020-ERR` — Executar `EXC-020-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-020-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-021 — Atualizar catálogo, CA e descrição via SIGOB

**Identificação:** `FUNC-021` · Fonte `RF-021` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Consumir catálogo oficial de materiais, códigos e CA com rastreabilidade de origem e disponibilidade dos dados necessários. **Resultado de negócio:** Selecionar EPIs corretos e documentáveis.

**Atores:** Integrador; TST/Almoxarife como consumidores. **Pré-condições declaradas:** Contrato SIGOB e acesso aprovados. **Pós-condições declaradas:** Catálogo consultável com origem/atualização identificadas.

**Origem da informação:** Q-01; A-01 §13. Evidência técnica indicada: `catalogo_epi_sigob; CUSTOS-SIGOB.md`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Espelho reportado; ingestão real ausente.

**Tela/área:** `/solicitacoes, /admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `catalogo_epi_sigob,retirada_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Conector autorizado obtém catálogo de EPIs do SIGOB.
2. Valida código, descrição, unidade, CA e data/origem disponíveis.
3. Atualiza espelho do catálogo sem reescrever dados de retiradas concluídas.
4. Formulário de solicitação consome catálogo sincronizado com indicação de desatualização quando pertinente.

**Fluxo alternativo `ALT-021-01`:** EPI sem CA válido passa a revisão conforme regra de negócio pendente.

**Fluxo de exceção `EXC-021-01`:** Código ausente, lote divergente ou SIGOB indisponível: manter último dado identificável sem afirmar atualização atual.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Catálogo de EPIs desatualizado ou indisponível para atualização.”

**Rastreabilidade de regras:** RN-019, RN-021. **Permissões:** Aplicar política por perfil/obra para este recurso. **UX:** Estados de tela do padrão transversal. **Dados:** RD-011. **Integrações:** RI-002. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-021-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `ingestao SIGOB candidata`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes, /admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `catalogo_epi_sigob,retirada_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-09`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-021-01` — Um código sem CA válido é sinalizado para revisão segundo política aprovada.
- `CA-FUNC-021-02` — Atualização de catálogo não altera automaticamente o CA registrado em entrega concluída.
- `CA-FUNC-021-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-021` — Cenário principal e critérios do `RF-021`, com dados sintéticos autorizados.
- `TST-FUNC-021-ALT` — Confirmar fluxo `ALT-021-01` sem duplicar operações.
- `TST-FUNC-021-ERR` — Executar `EXC-021-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-021-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-022 — Capturar custo SIGOB por entrega

**Identificação:** `FUNC-022` · Fonte `RF-022` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Associar custo unitário/total oficial aos itens efetivamente entregues, com data, origem e correção versionada quando aprovada. **Resultado de negócio:** Gerar gestão financeira rastreável.

**Atores:** Integrador; SMS/Gestor para consulta. **Pré-condições declaradas:** Movimento efetivo com correspondência SIGOB. **Pós-condições declaradas:** Snapshot financeiro por item recuperável apenas por perfil autorizado.

**Origem da informação:** Q-01; A-01 §13. Evidência técnica indicada: `retirada_item_custos; trigger relatado`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Parcial: custo histórico pode ser atualizado sem trilha equivalente.

**Tela/área:** `/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `retirada_item_custos,retirada_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Após retirada concluída, integração recebe referência e valores oficiais do SIGOB.
2. Associa custo unitário e total ao item entregue e registra origem temporal.
3. Somente SMS/Gestor autorizado consulta valores por obra e período.
4. Quando corrigido segundo procedimento aprovado, preserva valor anterior, versão e justificativa.

**Fluxo alternativo `ALT-022-01`:** Sem custo informado, Vale/indicador apresenta PENDENTE DE VALOR, nunca zero presumido.

**Fluxo de exceção `EXC-022-01`:** Valor para retirada errada, custo alterado sem trilha ou pedido sem entrega: recusar associação.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Custo ainda não conciliado com o SIGOB.”

**Rastreabilidade de regras:** RN-018, RN-019, RN-022. **Permissões:** RP-011. **UX:** Estados de tela do padrão transversal. **Dados:** RD-010. **Integrações:** RI-003. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-022-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `snapshot de custos SIGOB candidato`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retirada_item_custos,retirada_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-05`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-022-01` — Custo não aparece para TST/Almoxarife mesmo após inspeção direta das consultas.
- `CA-FUNC-022-02` — Corrigir custo após entrega preserva valor anterior, justificativa e trilha; não altera silenciosamente documentos emitidos.
- `CA-FUNC-022-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-022` — Cenário principal e critérios do `RF-022`, com dados sintéticos autorizados.
- `TST-FUNC-022-ALT` — Confirmar fluxo `ALT-022-01` sem duplicar operações.
- `TST-FUNC-022-ERR` — Executar `EXC-022-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-022-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-023 — Conciliar movimentos/estoque com SIGOB

**Identificação:** `FUNC-023` · Fonte `RF-023` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Identificar divergências entre retiradas registradas na Central e movimentos de materiais no SIGOB, sem duplicar contabilizações. **Resultado de negócio:** Assegurar consistência entre operação e inventário.

**Atores:** Integrador/SMS/Almoxarifado conforme papel. **Pré-condições declaradas:** Movimentos central e SIGOB disponíveis. **Pós-condições declaradas:** Divergências rastreadas e encaminhadas.

**Origem da informação:** Q-01; A-01 §13. Evidência técnica indicada: `README e controle manual de estoque`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Pendente: falta conector de movimentos/saldo.

**Tela/área:** `/solicitacoes, /admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `retirada_itens,catalogo_epi_sigob` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Rotina autorizada compara movimentos da Central e SIGOB por identificadores acordados.
2. Classifica correspondência, divergência, ausência e duplicidade.
3. Executa conciliação idempotente e registra resultados e exceções.
4. Responsável autorizado visualiza pendências e encaminha correção sem reabrir entrega válida.

**Fluxo alternativo `ALT-023-01`:** Saldo de estoque pode ser exibido quando contrato de consulta for aprovado, não como disponibilidade inferida.

**Fluxo de exceção `EXC-023-01`:** Timeout, duplicidade ou conflito de movimentos: não gerar movimentos fictícios nem alterar retirada confirmada.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Há movimentações pendentes de conciliação com o SIGOB.”

**Rastreabilidade de regras:** RN-021, RN-022. **Permissões:** RP-010. **UX:** Estados de tela do padrão transversal. **Dados:** Consultar inventário existente. **Integrações:** RI-003. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-023-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `conciliacao SIGOB candidata`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes, /admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retirada_itens,catalogo_epi_sigob` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-09`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-023-01` — Reprocessamento não duplica movimentação de material.
- `CA-FUNC-023-02` — Falha SIGOB preserva a retirada já confirmada e gera pendência de conciliação visível ao autorizado.
- `CA-FUNC-023-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-023` — Cenário principal e critérios do `RF-023`, com dados sintéticos autorizados.
- `TST-FUNC-023-ALT` — Confirmar fluxo `ALT-023-01` sem duplicar operações.
- `TST-FUNC-023-ERR` — Executar `EXC-023-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-023-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-024 — Exibir indicadores financeiros por obra

**Identificação:** `FUNC-024` · Fonte `RF-024` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Exibir custos e indicadores de EPIs por período, obra, colaborador e material, filtrados à autorização do SMS/Gestor e origem oficial de dados. **Resultado de negócio:** Acompanhar custos e reposições.

**Atores:** SMS, Gestor de Obra. **Pré-condições declaradas:** Dados financeiros conciliados; perfil/obra autorizados. **Pós-condições declaradas:** Indicadores coerentes com o recorte e detalhamento disponível.

**Origem da informação:** Q-01; A-01 §§5,7,15. Evidência técnica indicada: `/dashboard; RPCs financeiras`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Implementação reportada; dados dependem de SIGOB e erros podem parecer zeros.

**Tela/área:** `/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `retirada_item_custos,retiradas,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS ou Gestor acessa dashboard financeiro.
2. Seleciona obras permitidas, período e recortes de colaborador/material.
3. Serviço agrega apenas valores oficiais permitidos e informa cobertura de dados.
4. Tela apresenta custos, indicadores, filtros e origem, distinguindo zero real e custo ausente.

**Fluxo alternativo `ALT-024-01`:** Sem dados legítimos no recorte, exibir estado vazio explícito, não card com zero interpretado como sucesso da consulta.

**Fluxo de exceção `EXC-024-01`:** Falha de RPC, obra não autorizada ou série parcial: sinalizar e não apresentar números enganadores.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Indicadores indisponíveis ou incompletos para este período.”

**Rastreabilidade de regras:** RN-002, RN-022. **Permissões:** RP-011. **UX:** RX-010. **Dados:** RD-010. **Integrações:** RI-003. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-024-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC dashboard`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `retirada_item_custos,retiradas,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-024-01` — Gestor de Obra A não enxerga valores da obra B por URL, RPC ou filtro.
- `CA-FUNC-024-02` — Erro ou ausência de custo não é representado como custo zero sem identificação da condição.
- `CA-FUNC-024-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-024` — Cenário principal e critérios do `RF-024`, com dados sintéticos autorizados.
- `TST-FUNC-024-ALT` — Confirmar fluxo `ALT-024-01` sem duplicar operações.
- `TST-FUNC-024-ERR` — Executar `EXC-024-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-024-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-025 — Comparar custos por função e obra

**Identificação:** `FUNC-025` · Fonte `RF-025` · Prioridade `Should` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Oferecer comparação entre colaboradores da mesma função e contexto autorizado, com recorte temporal definido e origem transparente. **Resultado de negócio:** Identificar comportamento de consumo e oportunidade de melhoria.

**Atores:** SMS, Gestor de Obra. **Pré-condições declaradas:** Dados históricos suficientes e regra temporal aprovada. **Pós-condições declaradas:** Comparativos sem alteração silenciosa ao ocorrer transferência.

**Origem da informação:** Q-01; A-01 §§8,17. Evidência técnica indicada: `RPC de comparativo por função/obra atual`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Implementado reportado com risco de população histórica mutável.

**Tela/área:** `/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `colaboradores,obras,retirada_item_custos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Gestor ou SMS escolhe obra, período e função para comparação.
2. Sistema resolve população de colaboradores conforme critério histórico aprovado.
3. Aplica custos conciliados e ressalvas de cobertura às comparações.
4. Exibe comparação contextualizada com quantidade amostral e filtros.

**Fluxo alternativo `ALT-025-01`:** Sem grupos equivalentes suficientes, apresentar indisponibilidade em vez de ranking.

**Fluxo de exceção `EXC-025-01`:** Mudança de lotação distorce população histórica ou dados são parciais: bloquear interpretação como comparativo definitivo.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não há base suficiente e comparável para este indicador.”

**Rastreabilidade de regras:** RN-023. **Permissões:** RP-011. **UX:** RX-010. **Dados:** RD-012. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-025-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC comparativo`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `colaboradores,obras,retirada_item_custos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-06`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-025-01` — Transferir colaborador de obra não reclassifica indicadores históricos sem regra explicitamente aprovada.
- `CA-FUNC-025-02` — Sem base comparável, a interface informa indisponibilidade em vez de ranking enganoso.
- `CA-FUNC-025-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-025` — Cenário principal e critérios do `RF-025`, com dados sintéticos autorizados.
- `TST-FUNC-025-ALT` — Confirmar fluxo `ALT-025-01` sem duplicar operações.
- `TST-FUNC-025-ERR` — Executar `EXC-025-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-025-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-026 — Gerar Vale Desconto por perda

**Identificação:** `FUNC-026` · Fonte `RF-026` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Gerar e rastrear Vale Desconto quando a entrega/reposição decorre de perda, com vínculo a pedido/retirada e cálculo dependente de custo oficial. **Resultado de negócio:** Tratar evento financeiro com evidência.

**Atores:** Sistema; Gestor/SMS como consultores. **Pré-condições declaradas:** Motivo perda registrado; evento elegível. **Pós-condições declaradas:** Vale com estado e histórico vinculados à retirada.

**Origem da informação:** Q-01; A-01 §§7–8. Evidência técnica indicada: `vales_desconto; triggers e estados`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Regras implementadas reportadas; ciência/condição de entrega conflitante.

**Tela/área:** `/dashboard, /retiradas/$retiradaId`; padrão `AppLayout autenticado`. **Entidades de referência:** `vales_desconto,vale_desconto_itens` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Registro de perda em reposição/entrega gera evento elegível a Vale.
2. Sistema vincula Vale à solicitação/retirada e itens envolvidos sem duplicar.
3. Consulta custo oficial, mantendo estado pendente quando não disponível.
4. Exibe acompanhamento do Vale sem impedir a entrega do EPI.

**Fluxo alternativo `ALT-026-01`:** Se um Vale já existir para o evento, retornar ao registro existente.

**Fluxo de exceção `EXC-026-01`:** Custo ausente, duplicação concorrente ou regra de ciência conflitante: não inventar valor nem reter item de segurança.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Vale registrado; aguardando informação de custo para continuidade.”

**Rastreabilidade de regras:** RN-024. **Permissões:** RP-012. **UX:** Estados de tela do padrão transversal. **Dados:** RD-013. **Integrações:** RI-003. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-026-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `triggers/RPC vale`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard, /retiradas/$retiradaId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `vales_desconto,vale_desconto_itens` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-07`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-026-01` — Evento de perda gera Vale conforme regra aprovada sem duplicação.
- `CA-FUNC-026-02` — Ausência de custo não impõe valor inventado e é apresentada como pendência de valoração.
- `CA-FUNC-026-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-026` — Cenário principal e critérios do `RF-026`, com dados sintéticos autorizados.
- `TST-FUNC-026-ALT` — Confirmar fluxo `ALT-026-01` sem duplicar operações.
- `TST-FUNC-026-ERR` — Executar `EXC-026-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-026-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-027 — Decidir abono ou não abono de Vale

**Identificação:** `FUNC-027` · Fonte `RF-027` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao Gestor autorizado pela obra registrar decisão de abonar ou não abonar Vale, com justificativa e trilha; SMS possui consulta conforme matriz declarada. **Resultado de negócio:** Dar decisão gerencial rastreável.

**Atores:** Gestor (decisão); SMS (consulta). **Pré-condições declaradas:** Vale elegível e obra autorizada. **Pós-condições declaradas:** Vale decidido, autor/data registrados e evento auditável.

**Origem da informação:** Q-01; A-01 §§8,17. Evidência técnica indicada: `/dashboard; RPC de decisão; status do Vale`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Parcial: ciência do Vale parece condicionar conclusão.

**Tela/área:** `/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `vales_desconto,vale_desconto_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Gestor autenticado abre Vale associado à obra de sua responsabilidade.
2. Consulta motivo, itens, custos oficiais, eventos e documentos permitidos.
3. Escolhe ABONAR ou NÃO ABONAR e registra decisão conforme justificativa aprovada.
4. Servidor valida permissão da obra, persistência e trilha da decisão.

**Fluxo alternativo `ALT-027-01`:** SMS consulta o Vale sem direito de decidir; ciência do colaborador é processo distinto sujeito a definição.

**Fluxo de exceção `EXC-027-01`:** Gestor sem obra, Vale já encerrado ou condição financeira incompleta: bloquear deliberação ou orientar estado correspondente.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível registrar a decisão sobre o Vale Desconto.”

**Rastreabilidade de regras:** RN-024, RN-025. **Permissões:** RP-012. **UX:** Estados de tela do padrão transversal. **Dados:** RD-013. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-027-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC decisao vale`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `vales_desconto,vale_desconto_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-07`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-027-01` — Gestor de outra obra e SMS em modo consulta não conseguem deliberar sobre o Vale.
- `CA-FUNC-027-02` — Decisão e qualquer eventual ciência não podem impedir entrega de EPI necessária à segurança, conforme regra final aprovada.
- `CA-FUNC-027-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-027` — Cenário principal e critérios do `RF-027`, com dados sintéticos autorizados.
- `TST-FUNC-027-ALT` — Confirmar fluxo `ALT-027-01` sem duplicar operações.
- `TST-FUNC-027-ERR` — Executar `EXC-027-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-027-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-028 — Emitir e encaminhar Vale não abonado

**Identificação:** `FUNC-028` · Fonte `RF-028` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Emitir PDF de Vale não abonado e encaminhar para os contatos administrativos oficiais da obra, registrando estados de geração, aceite pela API e entrega efetiva quando possível. **Resultado de negócio:** Encaminhar documento ao administrativo.

**Atores:** Sistema; SMS/Gestor em consulta autorizada. **Pré-condições declaradas:** Vale não abonado; destinatário Apdata disponível. **Pós-condições declaradas:** PDF protegido, evento e encaminhamento rastreáveis.

**Origem da informação:** Q-01; A-01 §§7,13,18. Evidência técnica indicada: `enviar-vale-desconto/index.ts; Resend`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Edge Function reportada; envio real não exercitado e gravações podem falhar silenciosamente.

**Tela/área:** `/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `vale_desconto_encaminhamentos,documentos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Vale NÃO ABONADO elegível inicia preparação do documento.
2. Sistema gera PDF identificado e recupera contatos administrativos oficiais da obra.
3. Serviço solicita envio ao provedor e registra estados de preparação, aceite de API e entrega quando comprovada.
4. Usuário autorizado consulta protocolo, tentativas, falhas e eventual reenvio idempotente.

**Fluxo alternativo `ALT-028-01`:** Ação de baixar PDF sem envio pode existir quando autorizada, distinguindo emissão e encaminhamento.

**Fluxo de exceção `EXC-028-01`:** E-mail rejeitado, bounce, falha de persistência ou contato ausente: estado pendente/falhou, sem declarar entrega.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Documento gerado, mas o encaminhamento está pendente de confirmação.”

**Rastreabilidade de regras:** RN-025, RN-026. **Permissões:** RP-012. **UX:** Estados de tela do padrão transversal. **Dados:** RD-013. **Integrações:** RI-001, RI-006. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-028-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `enviar-vale-desconto / Resend`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `vale_desconto_encaminhamentos,documentos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-07, DEC-REQ-10`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-028-01` — Falha no provedor não é registrada como entrega concluída; possibilidade de reprocessar sem duplicar.
- `CA-FUNC-028-02` — A Central não aplica desconto de folha automaticamente sem processo jurídico/administrativo aprovado.
- `CA-FUNC-028-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-028` — Cenário principal e critérios do `RF-028`, com dados sintéticos autorizados.
- `TST-FUNC-028-ALT` — Confirmar fluxo `ALT-028-01` sem duplicar operações.
- `TST-FUNC-028-ERR` — Executar `EXC-028-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-028-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-029 — Emitir ficha consolidada por colaborador

**Identificação:** `FUNC-029` · Fonte `RF-029` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Gerar ficha consolidada e auditável com retiradas, CAs, datas, identificação do recebedor, meios de comprovação e referências de integridade. **Resultado de negócio:** Disponibilizar comprovante histórico unificado.

**Atores:** SMS. **Pré-condições declaradas:** Colaborador e entregas elegíveis; permissão SMS. **Pós-condições declaradas:** Documento emitido com protocolo verificável.

**Origem da informação:** Q-01; A-01 §7. Evidência técnica indicada: `/documentos; documentos_epi_emitidos`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Código reportado; PDF via impressão no navegador, sem homologação completa.

**Tela/área:** `/documentos, /documentos/emitidos/$documentoId`; padrão `DocumentPreview/PrintLayout`. **Entidades de referência:** `documentos_epi_emitidos,documento_epi_aceites` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS seleciona colaborador e período para ficha consolidada.
2. Sistema reúne retiradas e aceites válidos, com CAs e documentos relacionados.
3. Registra emissão com protocolo e vínculos de evidência.
4. Oferece pré-visualização e impressão A4 íntegra, com identificação da origem e verificabilidade.

**Fluxo alternativo `ALT-029-01`:** Se houver invalidação/substituição, apresentar a versão válida e referência histórica conforme regra aprovada.

**Fluxo de exceção `EXC-029-01`:** Falta de dados ou evidência inválida: não emitir ficha como completa sem sinalizar pendência.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível emitir uma ficha completa com os registros disponíveis.”

**Rastreabilidade de regras:** RN-018, RN-027. **Permissões:** RP-013. **UX:** RX-011. **Dados:** RD-014. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-029-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC emissao documento`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/documentos, /documentos/emitidos/$documentoId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `documentos_epi_emitidos,documento_epi_aceites` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-029-01` — Ficha contém dados das retiradas válidas no período e preserva referências de origem.
- `CA-FUNC-029-02` — Documento não incorpora aceite invalidado como válido e não expõe dados biométricos desnecessários.
- `CA-FUNC-029-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-029` — Cenário principal e critérios do `RF-029`, com dados sintéticos autorizados.
- `TST-FUNC-029-ALT` — Confirmar fluxo `ALT-029-01` sem duplicar operações.
- `TST-FUNC-029-ERR` — Executar `EXC-029-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-029-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-030 — Auditar aceites, substituições e integridade

**Identificação:** `FUNC-030` · Fonte `RF-030` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao SMS consultar eventos, evidências, invalidações e substituições, com autoria, datas e justificativas, sem edição retroativa indevida. **Resultado de negócio:** Investigar conformidade e exceções.

**Atores:** SMS. **Pré-condições declaradas:** Perfil SMS autorizado e registro existente. **Pós-condições declaradas:** Dossiê consistente e trilha verificável.

**Origem da informação:** Q-01; A-01 §§5,7. Evidência técnica indicada: `/auditoria; /auditoria/$aceiteId; /substituicao/$aceiteId`. **Estado atual informado:** IMPLEMENTADO NO CÓDIGO SEGUNDO A AUDITORIA — NÃO HOMOLOGADO. Detalhe: Reportado implementado; limite 500 e testes não realizados.

**Tela/área:** `/auditoria, /auditoria/$aceiteId, /substituicao/$aceiteId`; padrão `AppLayout autenticado`. **Entidades de referência:** `aceites_epi,aceite_invalidacoes,eventos_aceite` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS consulta lista auditável de aceites e aplica filtros.
2. Abre dossiê com eventos, prova de integridade, origem e status.
3. Quando autorizado, registra invalidação fundamentada preservando evidência original.
4. Se aplicável, cria fluxo rastreável de substituição com nova retirada e vínculo explícito.

**Fluxo alternativo `ALT-030-01`:** Aceite já invalidado permanece consultável com rótulo apropriado, sem reaproveitar sua evidência.

**Fluxo de exceção `EXC-030-01`:** Invalidação sem justificativa, conflito de status ou registro alheio: negar alteração e preservar histórico.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível concluir esta ação de auditoria.”

**Rastreabilidade de regras:** RN-027. **Permissões:** RP-009. **UX:** RX-006. **Dados:** RD-007, RD-014. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-030-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC auditoria/invalidação`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/auditoria, /auditoria/$aceiteId, /substituicao/$aceiteId` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `aceites_epi,aceite_invalidacoes,eventos_aceite` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-030-01` — Invalidar aceite não apaga as evidências originais; nova retirada registra a relação substitutiva.
- `CA-FUNC-030-02` — Listagem ultrapassa o limite inicial sem omitir registros silenciosamente.
- `CA-FUNC-030-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-030` — Cenário principal e critérios do `RF-030`, com dados sintéticos autorizados.
- `TST-FUNC-030-ALT` — Confirmar fluxo `ALT-030-01` sem duplicar operações.
- `TST-FUNC-030-ERR` — Executar `EXC-030-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-030-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-031 — Verificar documento por protocolo público

**Identificação:** `FUNC-031` · Fonte `RF-031` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir verificação pública técnica da autenticidade/protocolo de documento, sem divulgar ficha completa nem dados pessoais sensíveis. **Resultado de negócio:** Conferir a validade de uma evidência.

**Atores:** Portador do protocolo; serviço público. **Pré-condições declaradas:** Protocolo recebido e formato válido. **Pós-condições declaradas:** Retorno limitado a resultado de integridade/autenticidade autorizado.

**Origem da informação:** Q-01; A-01 §5. Evidência técnica indicada: `/verificar-documento/$protocolo`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Rota pública reportada; análise profunda de exposição pendente.

**Tela/área:** `/verificar-documento/$protocolo`; padrão `PublicLayout`. **Entidades de referência:** `documentos_epi_emitidos,eventos_documento` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Visitante informa protocolo na rota pública de verificação.
2. Serviço consulta somente resultado técnico mínimo e estado atual do protocolo.
3. Página informa verificação válida, inválida ou indisponível.
4. Não disponibiliza dados pessoais, custos, imagem ou URL privada da ficha.

**Fluxo alternativo `ALT-031-01`:** Protocolo revogado/invalido: exibir resultado técnico genérico, sem revelar identidade.

**Fluxo de exceção `EXC-031-01`:** Protocolo inexistente, malformado ou serviço fora: resposta minimizada sem enumeração de titulares.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível verificar este protocolo neste momento.”

**Rastreabilidade de regras:** RN-027, RN-028. **Permissões:** RP-014. **UX:** RX-012. **Dados:** RD-014. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-031-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `RPC verificacao documento`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/verificar-documento/$protocolo` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `documentos_epi_emitidos,eventos_documento` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-031-01` — Protocolo inexistente ou inválido não revela pessoa, obra, custo ou dado biométrico.
- `CA-FUNC-031-02` — Resultado distingue verificado, inválido e indisponível sem fornecer URL de documento privado.
- `CA-FUNC-031-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-031` — Cenário principal e critérios do `RF-031`, com dados sintéticos autorizados.
- `TST-FUNC-031-ALT` — Confirmar fluxo `ALT-031-01` sem duplicar operações.
- `TST-FUNC-031-ERR` — Executar `EXC-031-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-031-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-032 — Importar colaboradores sob controle

**Identificação:** `FUNC-032` · Fonte `RF-032` · Prioridade `Should` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir ao SMS importar cadastros quando autorizado, reportando validações, duplicidades e eventuais gravações parciais de forma transparente. **Resultado de negócio:** Atualizar dados sem mascarar erros.

**Atores:** SMS. **Pré-condições declaradas:** Arquivo de origem autorizado e formato esperado. **Pós-condições declaradas:** Importação rastreável com resumo de aceitos, recusados e pendências.

**Origem da informação:** Q-01; A-01 §12. Evidência técnica indicada: `admin.tsx importação em chamadas separadas; R.E. numérico`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Implementado reportado; atomicidade e regra de R.E. pendentes.

**Tela/área:** `/admin`; padrão `AppLayout autenticado`. **Entidades de referência:** `colaboradores,obras` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. SMS seleciona planilha de colaboradores autorizada.
2. Sistema verifica formato, colunas, R.E. e eventuais duplicidades antes do envio.
3. Apresenta prévia do resultado e necessidade de criar/associar obras.
4. Servidor processa com registro de sucesso, falhas e parcialidade transparente.

**Fluxo alternativo `ALT-032-01`:** Linhas inválidas geram relatório para correção, sem mascarar rejeições.

**Fluxo de exceção `EXC-032-01`:** Importação parcialmente aplicada ou contrato de R.E. indefinido: não informar sucesso integral.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Importação concluída parcialmente. Confira os registros rejeitados.”

**Rastreabilidade de regras:** RN-020. **Permissões:** RP-010. **UX:** RX-013. **Dados:** RD-002. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-032-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `importacao admin existente`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/admin` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `colaboradores,obras` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-08`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-032-01` — Falha na metade da importação não é apresentada como sucesso integral.
- `CA-FUNC-032-02` — Formato de R.E. e preservação de dado original seguem contrato validado com RH.
- `CA-FUNC-032-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-032` — Cenário principal e critérios do `RF-032`, com dados sintéticos autorizados.
- `TST-FUNC-032-ALT` — Confirmar fluxo `ALT-032-01` sem duplicar operações.
- `TST-FUNC-032-ERR` — Executar `EXC-032-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-032-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-033 — Exibir status de conectividade e pendências

**Identificação:** `FUNC-033` · Fonte `RF-033` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Informar online/offline, dados disponíveis, ações proibidas e solicitações ainda não enviadas; proteger dados locais por usuário e expiração de sessão. **Resultado de negócio:** Entender o que pode ser feito sem rede.

**Atores:** TST, Almoxarife. **Pré-condições declaradas:** Aplicação carregada, cache local quando existente. **Pós-condições declaradas:** Estado da conexão e ações permitidas comunicados com precisão.

**Origem da informação:** Q-01; A-01 §§8–9,16. Evidência técnica indicada: `offline-status; IndexedDB/localStorage; TTL 24h`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Existência reportada; segurança, retenção e sincronização não testadas.

**Tela/área:** `/solicitacoes, /retiradas`; padrão `AppLayout autenticado`. **Entidades de referência:** `preparacoes_offline` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Ao carregar, sistema determina conexão, sessão e cache próprio do usuário.
2. Mostra banner online/offline e idade do cache de consultas disponíveis.
3. Distingue solicitação em fila local de pedido gravado no servidor.
4. Na reconexão, oferece estado de sincronização e resolução de pendência sem permitir aceite offline.

**Fluxo alternativo `ALT-033-01`:** Expiração da sessão offline exige reautenticação antes de visualizar dados restritos.

**Fluxo de exceção `EXC-033-01`:** Cache de outro usuário ou fila legada não autorizada: não revelar dados ou executar sincronização indevida.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Você está offline. Algumas ações estarão disponíveis somente após reconectar.”

**Rastreabilidade de regras:** RN-016, RN-029. **Permissões:** RP-015. **UX:** RX-008. **Dados:** RD-015. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-033-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `storage local + sync prevista`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes, /retiradas` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `preparacoes_offline` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-12`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-033-01` — Offline não aparece como condição de “salvo no servidor” para solicitação enfileirada localmente.
- `CA-FUNC-033-02` — Ao trocar de usuário, dados de cache alheio não ficam acessíveis pela aplicação.
- `CA-FUNC-033-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-033` — Cenário principal e critérios do `RF-033`, com dados sintéticos autorizados.
- `TST-FUNC-033-ALT` — Confirmar fluxo `ALT-033-01` sem duplicar operações.
- `TST-FUNC-033-ERR` — Executar `EXC-033-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-033-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-034 — Consultar dados com paginação completa

**Identificação:** `FUNC-034` · Fonte `RF-034` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir filtrar, ordenar e paginar solicitações, retiradas, auditoria e documentos em toda a coleção autorizada, sem truncamento fixo não explicado. **Resultado de negócio:** Localizar registros antigos e obter números confiáveis.

**Atores:** TST, Almoxarife, SMS, Gestor conforme recurso. **Pré-condições declaradas:** Serviço de consulta acessível e perfil autorizado. **Pós-condições declaradas:** Resultados completos no recorte, com total/continuação e mensagens distintas para erro.

**Origem da informação:** A-01 §§5,15,18. Evidência técnica indicada: `Limites 500 e leitura parcial encontrados`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: GAP confirmado pelo relato; depende de APIs/RPC com paginação.

**Tela/área:** `/solicitacoes,/retiradas,/auditoria,/dashboard`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacoes_epi,retiradas,aceites_epi` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Usuário escolhe filtros, ordenação e página da consulta.
2. Serviço aplica autorização e pagina conjunto completo de registros permitidos.
3. Tela apresenta página, total/indicador de continuidade e estado carregado.
4. Usuário navega até qualquer registro elegível, inclusive além de 500.

**Fluxo alternativo `ALT-034-01`:** A paginação pode ser por cursor ou página conforme contrato futuro, desde que consistente.

**Fluxo de exceção `EXC-034-01`:** Consulta truncada por limite técnico sem indicação ou falha mascarada: bloquear apresentação de total enganoso.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível recuperar todos os resultados desta pesquisa.”

**Rastreabilidade de regras:** RN-030. **Permissões:** RP-002. **UX:** RX-003, RX-006. **Dados:** Consultar inventário existente. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** RNF-004.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-034-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `consultas paginadas candidatas`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/solicitacoes,/retiradas,/auditoria,/dashboard` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacoes_epi,retiradas,aceites_epi` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-034-01` — Um registro além do item 500 é encontrado por filtro ou paginação autorizada.
- `CA-FUNC-034-02` — Erro de consulta não vira zero ou “nenhum registro encontrado” falso.
- `CA-FUNC-034-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-034` — Cenário principal e critérios do `RF-034`, com dados sintéticos autorizados.
- `TST-FUNC-034-ALT` — Confirmar fluxo `ALT-034-01` sem duplicar operações.
- `TST-FUNC-034-ERR` — Executar `EXC-034-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-034-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-035 — Apresentar falhas operacionais diferenciadas

**Identificação:** `FUNC-035` · Fonte `RF-035` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Distinguir carregamento, vazio, erro, proibição, offline e registro não encontrado nos fluxos relevantes, oferecendo recuperação segura. **Resultado de negócio:** Tomar decisões a partir de dados confiáveis.

**Atores:** Todos os usuários. **Pré-condições declaradas:** Interface em operação e APIs de leitura disponíveis. **Pós-condições declaradas:** Feedback condizente com o estado real.

**Origem da informação:** A-01 §§5,15,18; D-01. Evidência técnica indicada: `dashboard.tsx estados zerados; telas com error ausente`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Parcial relatado; correção UI priorizada.

**Tela/área:** `Todas as rotas autenticadas`; padrão `AppLayout autenticado`. **Entidades de referência:** `não se aplica` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Tela inicia carregamento com estado de progresso.
2. Recebe sucesso com dados, sucesso vazio, falha, proibição ou falta de rede.
3. Apresenta estado textual/visual específico e ação de recuperação quando aplicável.
4. Após nova tentativa, atualiza sem perder filtros ou contexto autorizado.

**Fluxo alternativo `ALT-035-01`:** Dados parciais indicam sua origem, período e incompletude em vez de zero.

**Fluxo de exceção `EXC-035-01`:** Erro técnico não pode ser convertido silenciosamente em “registro inexistente” ou “sem movimentação”.

**Mensagem sugerida, sujeita a revisão de linguagem:** “Não foi possível carregar as informações. Tente novamente.”

**Rastreabilidade de regras:** RN-030. **Permissões:** RP-002. **UX:** RX-003, RX-004. **Dados:** Consultar inventário existente. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** Critérios de qualidade transversais.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-035-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `camada de consulta e estados frontend`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `Todas as rotas autenticadas` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `não se aplica` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajuste de apresentação possível no Lovable, condicionado a aprovação de escopo. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-035-01` — Falha ao carregar dashboard informa indisponibilidade em vez de zeros apresentados como valores reais.
- `CA-FUNC-035-02` — Erro de detalhe não é exibido como objeto inexistente; tentativa novamente é possível quando pertinente.
- `CA-FUNC-035-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-035` — Cenário principal e critérios do `RF-035`, com dados sintéticos autorizados.
- `TST-FUNC-035-ALT` — Confirmar fluxo `ALT-035-01` sem duplicar operações.
- `TST-FUNC-035-ERR` — Executar `EXC-035-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-035-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-036 — Preservar integridade na exportação e transição

**Identificação:** `FUNC-036` · Fonte `RF-036` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Permitir exportação do código e planejamento de migração sem perda de regras de acesso, funções, anexos, dados históricos e integrações existentes. **Resultado de negócio:** Evoluir fora do Lovable mantendo continuidade.

**Atores:** TI/Equipe de engenharia. **Pré-condições declaradas:** Inventário e decisão arquitetural aprovados. **Pós-condições declaradas:** Artefatos exportados e planos verificáveis, sem migração silenciosa.

**Origem da informação:** E-01; A-01 §§10,16. Evidência técnica indicada: `src/ raiz; supabase/migrations; supabase/functions`. **Estado atual informado:** RELATADO_EM_AUDITORIA — VALIDAÇÃO PENDENTE. Detalhe: Planejado; sem exportação ainda.

**Tela/área:** `Todas`; padrão `AppLayout autenticado`. **Entidades de referência:** `metadados e configurações existentes` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Equipe registra baseline de código, telas, configurações e serviços existentes.
2. Conclui e homologa os ajustes de interface autorizados no Lovable.
3. Exporta código, funções e histórico de migrations, inventariando dependências Auth/Storage/Cloud.
4. Compara o conteúdo exportado e prepara plano de migração preservando regras e dados.

**Fluxo alternativo `ALT-036-01`:** Manter Cloud durante fase transitória é alternativa que exige decisão de arquitetura e plano de rollback.

**Fluxo de exceção `EXC-036-01`:** Exportação incompleta, segredo embutido, perda de função/RLS ou discrepância estrutural: impedir corte de ambiente.

**Mensagem sugerida, sujeita a revisão de linguagem:** “A transição ainda não foi validada; serviços existentes permanecem como referência.”

**Rastreabilidade de regras:** RN-031. **Permissões:** Aplicar política por perfil/obra para este recurso. **UX:** Estados de tela do padrão transversal. **Dados:** Consultar inventário existente. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** RNF-016, RO-001, RO-002.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-036-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `inventario/portabilidade, sem API definida`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `Todas` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `metadados e configurações existentes` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Ajustes estritamente visuais no Lovable; regras e serviços ficam para engenharia posterior. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Bloqueio registrado no catálogo:** `DEC-REQ-13`. Requisito funcional definido para discussão, **não aprovado para alteração automática de regra**.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-036-01` — Exportação lista explicitamente dependências SQL/RLS/Edge/Auth/Storage e funções externas.
- `CA-FUNC-036-02` — Nenhuma mudança visual no Lovable modifica regras SQL ou schema sem autorização e revisão.
- `CA-FUNC-036-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-036` — Cenário principal e critérios do `RF-036`, com dados sintéticos autorizados.
- `TST-FUNC-036-ALT` — Confirmar fluxo `ALT-036-01` sem duplicar operações.
- `TST-FUNC-036-ERR` — Executar `EXC-036-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-036-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

### FUNC-037 — Produzir rastreabilidade técnica e operacional

**Identificação:** `FUNC-037` · Fonte `RF-037` · Prioridade `Must` · Situação documental **Draft** · Maturidade funcional **3/5 provisória**, ou **2/5** para frente dependente de integração/decisão. Nenhuma funcionalidade está marcada como homologada.

**Objetivo e valor:** Registrar eventos relevantes de solicitação, atendimento, entrega, integração, documentos e Vale com autoria/resultado e proteção contra alteração indevida. **Resultado de negócio:** Investigar incidentes e prestar contas.

**Atores:** SMS, TI/segurança sob autorização. **Pré-condições declaradas:** Operação realizada em sistema. **Pós-condições declaradas:** Trilha preserva vínculo e não expõe segredos ou biometria bruta.

**Origem da informação:** Q-01; A-01 §§12,14. Evidência técnica indicada: `eventos do domínio; selos HMAC/SHA-256`. **Estado atual informado:** PARCIAL / PENDENTE. Detalhe: Estruturas reportadas; análise independente de completude não executada.

**Tela/área:** `/auditoria`; padrão `AppLayout autenticado`. **Entidades de referência:** `solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos` (modelo real ou candidato conforme inventário, sujeito à conferência).

**Fluxo principal esperado:**
1. Operação relevante recebe identificador, ator, obra, data e correlação.
2. Sistema registra evento de transição ou tentativa com desfecho e contexto minimizado.
3. Integrações e erros emitem trilha investigável sem segredo ou dado biométrico bruto.
4. SMS/TI consultam eventos conforme autorização e preservam a integridade do histórico.

**Fluxo alternativo `ALT-037-01`:** A investigação poderá correlacionar evento de interface, RPC, integração e documento por ID técnico.

**Fluxo de exceção `EXC-037-01`:** Falha na persistência obrigatória de evento crítico deve resultar em resultado seguro definido pelo domínio, nunca falso sucesso.

**Mensagem sugerida, sujeita a revisão de linguagem:** “A operação não pôde ser confirmada. Consulte o histórico antes de tentar novamente.”

**Rastreabilidade de regras:** RN-027, RN-032. **Permissões:** RP-009. **UX:** Estados de tela do padrão transversal. **Dados:** RD-014. **Integrações:** Sem integração externa direta identificada. **Qualidade/operação:** RNF-009.

**Validação no frontend:** exigir dados obrigatórios e coerência de preenchimento, informar mudanças de status, bloquear repetição visual durante processamento, apresentar erros sem mascará-los; sem usar a UI como barreira de autorização.

**Validação no servidor/dado:** confirmar identidade, perfil ativo, obra, estado e concorrência; aplicar atomicidade, unicidade e rastreabilidade relevantes. A validação específica deve respeitar o evento descrito em `EXC-037-01`.

**Dados, estados e experiência:** usar `loading`, `loaded`, `empty`, `validation_error`, `server_error`, `forbidden` e `offline` conforme aplicável; mensagens e estados legíveis em desktop, tablet e celular, sem expor dados/ações proibidos. Interface deve preservar foco e contexto após falha.

**API/RPC indicada:** `eventos SQL/logs`. **Contrato esperado em nível funcional:** entrada = ator autorizado + identificadores + parâmetros da ação; resposta = resultado, ID/status atualizado e referência correlacionável; falhas diferenciadas de autenticação, autorização, validação, conflito e indisponibilidade. **Não constitui assinatura final de endpoint.**

**Impacto por camada:** frontend = `/auditoria` e seus estados; backend = validar ator, obra, regra e idempotência/imutabilidade conforme natureza da operação; banco = usar entidades `solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos` respeitando constraints, RLS e auditoria, **sem propor migration nesta fase**.

**Fase de execução:** Engenharia e homologação após exportação, salvo autorização específica. Qualquer correção de autenticação efetiva, biometria, SQL, fluxo financeiro, integração, RLS ou persistência exige proposta técnica separada e aprovação explícita.

**Critérios de aceite rastreáveis:**
- `CA-FUNC-037-01` — Transição relevante tem identificador correlacionável, data, ator e desfecho.
- `CA-FUNC-037-02` — Falha de integração não é silenciosa e pode ser investigada sem acesso a segredo.
- `CA-FUNC-037-99` — Nos cenários de erro, negar efeitos proibidos, preservar histórico e oferecer mensagem não enganosa.

**Cenários de teste (planejados, não executados):**
- `TST-037` — Cenário principal e critérios do `RF-037`, com dados sintéticos autorizados.
- `TST-FUNC-037-ALT` — Confirmar fluxo `ALT-037-01` sem duplicar operações.
- `TST-FUNC-037-ERR` — Executar `EXC-037-01` e conferir mensagem, integridade e autorização.
- `TST-FUNC-037-UI` — Verificar loading/erro/offline (quando aplicável), acessibilidade, mobile e não vazamento visual.

## 8. Fluxos ponta a ponta e casos compostos

A divisão por funcionalidade não dispensa uma validação da jornada inteira. Os fluxos seguintes são roteiros de homologação candidatos e devem ser aprovados pela operação.
### 8.1 Solicitação, falta de estoque, devolução e atendimento

1. TST seleciona obra e colaborador autorizado, insere mais de um item e envia com token de idempotência (`FUNC-003`).
2. Consulta aparece em `PENDENTE` e pode ser localizada em histórico completo (`FUNC-004`, `FUNC-034`).
3. Almoxarife registra `AGUARDANDO_ESTOQUE` sem cancelar (`FUNC-007`), ou devolve com justificativa (`FUNC-008`).
4. TST corrige sob mesmo ID/número e evento de revisão (`FUNC-005`); pedido volta ao estado aprovado.
5. Almoxarife inicia atendimento com proteção de concorrência (`FUNC-006`).
6. Todos os eventos ficam correlacionáveis (`FUNC-037`).

**Cenários adicionais:** item substituído por motivo aprovado; queda de rede após envio; repetição de token; alteração concorrente; tentativa de agir em obra alheia; cancelamento em fase indevida.
### 8.2 Recebimento digital com biometria

1. Retirada elegível tem colaborador, obra, itens, CA e Almoxarife autorizados.
2. Se necessário, o Almoxarife solicita cadastro facial presencial (`FUNC-012`) com serviço realmente disponível.
3. O dispositivo efetua verificação online vinculada à retirada atual (`FUNC-013`).
4. A resposta verdadeira e válida atende política de prova de vida, identidade, integridade, validade e exclusividade.
5. O Almoxarife confirma retirada e único aceite (`FUNC-014`), sob atomicidade.
6. O histórico mostra origem, dados preservados e referência de evidência (`FUNC-017`, `FUNC-018`).

**Negativos obrigatórios:** demo, fraude suspeita, foto incorreta, prova de vida ausente, rejeição, expiração, mesma transação em duas retiradas, offline, reenvio de confirmação e chamada direta de RPC legado. Nenhum desses casos pode concluir recebimento digital.
### 8.3 Contingência física

1. O sistema informa offline/serviço indisponível e impossibilidade de validação digital (`FUNC-015`, `FUNC-033`).
2. Processo físico autorizado coleta assinatura na ficha real, sem afirmar comprovação biométrica.
3. Após reconexão, o Almoxarife registra data real, itens, pessoa/obra e anexo da ficha (`FUNC-016`).
4. Serviço valida acesso, formato e vínculo; a pessoa responsável confere semanticamente a assinatura.
5. Histórico e documentos distinguem a origem física e mantêm evidência privada (`FUNC-017`, `FUNC-029`).

**Atenção:** a auditoria indicou validação de formato/existência de hash enviado pelo cliente, mas não prova dos bytes do arquivo. Validação efetiva de integridade é trabalho técnico posterior.
### 8.4 Perda, Vale Desconto, decisão e e-mail

1. Motivo “perda” em entrega/solicitação elegível gera Vale rastreável e sem duplicação (`FUNC-026`).
2. Caso o custo ainda não esteja no SIGOB, o Vale permanece pendente de valoração (`FUNC-022`).
3. O Gestor da obra correspondente avalia e decide abonar ou não abonar (`FUNC-027`); SMS consulta, sem decidir.
4. EPI necessário à proteção é entregue independentemente da decisão do Gestor, segundo a regra declarada; qualquer exigência de ciência precisa ser reconciliada antes de aprovação final.
5. Vale não abonado origina PDF e encaminhamento ao Administrativo oficial (`FUNC-028`).
6. Estado **enviado à API** não equivale a **entregue na caixa**; registrar retorno do provedor quando possível, sem falso sucesso.

**Exceções:** custo ausente, Gestor de outra obra, decisão concorrente, contato ausente, erro de persistência, bounce, reenvio e ausência de autorização jurídica para desconto em folha.
### 8.5 Histórico, documentos e auditoria

1. Período, obra e colaborador são filtrados no servidor (`FUNC-017`, `FUNC-024`, `FUNC-034`).
2. O SMS emite ficha consolidada com apenas evidências válidas (`FUNC-029`).
3. Em caso de problema, consulta dossiê e executa invalidação/substituição sob justificativa e trilha (`FUNC-030`).
4. O verificador público responde apenas autenticidade mínima do protocolo (`FUNC-031`).
5. Mudanças futuras de regra, CA, lotação ou custo não podem reescrever os elementos históricos sem retificação formal (`FUNC-018`).

## 9. Estados de tela, UX, formulários e validações

| Estado | Apresentação necessária | Ação de recuperação | Observação de segurança |
|---|---|---|---|
| `initial` | Explicação breve e contexto inicial | Selecionar filtro/preencher | Não pré-selecionar obra não autorizada |
| `loading` | Progresso/placeholder textual | Aguardar ou cancelar com segurança | Não mostrar dado antigo como atual sem rótulo |
| `success` | Confirmação com ID/status/protocolo | Ver registro/voltar à lista | Não prometer envio/biometria sem comprovação |
| `empty` | Nenhum resultado no recorte autorizado | Limpar filtros | Só após sucesso de consulta completa |
| `validation_error` | Campo e regra específicos | Corrigir e reenviar | Erro client-side não dispensa servidor |
| `server_error` | Indisponibilidade distinta do vazio | Tentar novamente sem duplicar | Não revelar stack/SQL/token |
| `forbidden` | Negativa clara | Voltar à área permitida | Não revelar dados de obra/registro |
| `not_found` | Registro não encontrado com consulta bem-sucedida | Voltar/rever ID | Distinguir de erro técnico |
| `offline` | Sinal de conexão, data de cache, operações permitidas | Reconectar/usar ficha física | Nunca confirmar digitalmente |
| `queued` | Solicitação apenas na fila local | Sincronizar quando permitido | Não marcar “salvo no servidor” |
| `partial` | Cobertura incompleta/pendência de conciliação | Atualizar, consultar detalhes | Não converter ausências em zero |
| `expired` | Sessão ou biometria expirada | Revalidar | Nunca reutilizar evento antigo |
| `conflict` | Estado mudou por outra pessoa | Atualizar dados antes de agir | Evitar duplicidade/overwrite |
| `print_preview` | Documento A4 legível | Imprimir/voltar | Não expor documentos sem autorização |

**Requisitos de formulários:**
- Solicitação: obra autorizada, colaborador ativo conforme fonte, ao menos um item, quantidade válida, motivo por item e prevenção de duplicidade.
- Devolução: justificativa obrigatória, autoria e mesma identificação do pedido.
- Contingência: data real, obra, colaborador, itens e anexo; não produzir aceite biométrico.
- Importação: prévia, validação, relatório de falhas e rejeição explícita de registros inconsistentes.
- Periodicidade: regra, severidade, vigência e justificativa para mudança; evitar retroatividade silenciosa.
- Vale: exibir custo oficial, item, motivo, obra e decisão; justificar conforme política validada.
- Documentos: indicar período, titular, evidências válidas e versão/protocolo.
- Acessibilidade: rotular campos e erros, foco visível, ordem de teclado, contraste e leitura de status por tecnologia assistiva.
- Motion: animação somente como feedback/orientação, com opção de movimento reduzido e sem bloquear ação.

## 10. Padrão funcional para CRUD, confirmações e operações assíncronas

| Domínio | Criar | Consultar | Alterar | Excluir | Regras de exceção |
|---|---|---|---|---|---|
| Solicitações | TST/SMS | Obra autorizada | Corrigir quando devolvida | Cancelar só estado elegível; sem exclusão de história | Número/itens/histórico preservados |
| Retiradas | Criada pelo atendimento | Operacionais da obra e SMS | Não alterar concluída livremente | Não excluir concluída | Aceite único e rastreável |
| Aceites | No recebimento aprovado | Auditoria autorizada | Invalidar com trilha específica | Não apagar prova original | Substituição formal |
| Periodicidades | SMS | Operação conforme contexto | Configurar com vigência/versionamento pendente | Não retroagir sem decisão | Não alterar história silenciosamente |
| Usuários e vínculos | SMS/integrador | Sob RLS | Ajustar, ativar, suspender | Revogar origem certa | MANUAL preservado de APDATA |
| Catálogo/custos | Integrador SIGOB | Conforme papel | Corrigir sob versão aprovada | Não apagar valor original sem trilha | Sem valor inventado |
| Vale Desconto | Por evento de perda | SMS/Gestor por obra | Decisão pelo Gestor | Não excluir auditabilidade | Não bloquear entrega nem efetuar débito automático |
| Documentos | SMS | Usuários autorizados/resultado mínimo público | Emissão de nova versão | Sem apagar emissão anterior | Invalidar/substituir com histórico |
| Contingência | Almoxarife autorizado | Operação/auditoria | Retificar somente formalmente | Não suprimir ficha | Anexo privado assinado obrigatório |

**Assíncronos que devem comunicar estados:** importação, sincronização Apdata/SIGOB, envio de PDF/e-mail, geração de documentos, filas offline permitidas, carregamento paginado e consulta de provedor biométrico. Estratégia de fila, backoff e webhooks é futura decisão de engenharia.

## 11. Matriz de permissão detalhada e casos negativos

| Escopo de teste | Operação proibida | Resultado esperado |
|---|---|---|
| TST | Consultar custo via UI, SDK, RPC, exportação ou manipulação de filtros | 403/negativa equivalente; nenhum valor financeiro retornado |
| Almoxarife | Idem acima; decidir Vale; alterar periodicidade | Negativa em todas as camadas |
| Gestor | Consultar obra não autorizada ou criar/atender solicitação | Negativa sem identificação de terceiros |
| SMS | Executar decisão que o produto reserva ao Gestor | Consulta somente até formalização de exceção |
| Usuário sem perfil ou inativo | Acessar rotas autenticadas por fallback | Negativa, jamais atribuição automática de ALMOXARIFE |
| Operador transferido de obra | Operar antiga obra sem vínculo válido | Revogar acesso originado de APDATA, preservar concessão MANUAL se existente |
| Visitante público | Obter documento privado por protocolo | Apenas estado técnico mínimo |
| Usuário de obra diferente | Acessar detalhe por ID adivinhado | Nenhum dado nem alteração |
| Sessão offline expirada | Reutilizar dados locais ou confirmar retirada | Reautenticação e bloqueio de aceite |
| Integrador sem credencial corporativa | Acionar sincronizações privilegiadas | Negativa sem processamento |

## 12. Dados, entidades, integridade e estados históricos

As entidades são as que aparecem no inventário de A-01/R-01; **não constitui schema a implementar**. O objetivo é registrar o comportamento que deve ser preservado.

| Domínio | Entidades relatadas/candidatas | Integridade funcional |
|---|---|---|
| Identidade e obra | `profiles`, `usuarios_obras`, `obras`, `colaboradores` | Vínculo por origem, status, restrição por obra e R.E. |
| Solicitação | `solicitacoes_epi`, `solicitacao_epi_itens`, `solicitacao_epi_eventos` | Token idempotente, mesmo número na devolução, histórico de diferenças |
| Atendimento e retirada | `retiradas`, `retirada_itens` | Unicidade retirada/solicitação e congelamento da entrega concluída |
| Aceite e auditoria | `aceites_epi`, `eventos_aceite`, `aceite_invalidacoes`, `biometria_vinculos_aceite` | Aceite único, verificações não reutilizadas, evidências preservadas |
| Biometria | `biometria_cadastros`, `biometria_verificacoes`, `biometria_config` | Provedor, resultado, validade e privacidade; motor externo não inspecionado |
| Periodicidade | `epi_periodicidades`, `retirada_item_controle` | Regra e contexto temporal; método de retificação a aprovar |
| Catálogo e custo | `catalogo_epi_sigob`, `retirada_item_custos` | CA/custo na entrega, origem oficial e correção versionada candidata |
| Contingência | `contingencia_documentos` | Ficha física privada, data real, hash efetivamente verificado |
| Documentos | `documentos_epi_emitidos`, `documento_epi_aceites`, `documento_epi_retiradas` | Snapshot, protocolo e versão/verificação |
| Vales | `vales_desconto`, `vale_desconto_itens`, `vale_desconto_eventos`, `vale_desconto_encaminhamentos` | Decisão autorizada e histórico de envio |
| Offline | `preparacoes_offline`, IndexedDB/localStorage | Cache de usuário, vigência, fila somente de ações permitidas |

**Pendências de domínio que impedem fechamento de regras:** qual retirada serve de referência para periodicidade; congelar ou reprocessar classificações; origem/versionamento de custo; população histórica por obra/função; ciência do Vale versus entrega; formato de R.E.; retenção e descarte biométrico.

## 13. APIs, RPCs e contratos esperados — catálogo funcional

Esta matriz **não cria endpoints REST**. O sistema atual usa SDK/RPC e funções gerenciadas; o contrato final deve ser verificado no código/Cloud e documentado posteriormente.
| Função | Operação atual relatada / candidata | Condição funcional | Resultado/erro necessário |
|---|---|---|---|
| FUNC-001 | `Cloud Auth / perfil` | Papel/obra/estado válidos, invariantes de `RF-001` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-002 | `RLS/tem_acesso_obra` | Papel/obra/estado válidos, invariantes de `RF-002` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-003 | `criar_solicitacao_epi` | Papel/obra/estado válidos, invariantes de `RF-003` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-004 | `consulta de solicitacoes` | Papel/obra/estado válidos, invariantes de `RF-004` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-005 | `atualizar_solicitacao_epi` | Papel/obra/estado válidos, invariantes de `RF-005` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-006 | `RPC iniciar atendimento` | Papel/obra/estado válidos, invariantes de `RF-006` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-007 | `RPCs de estoque` | Papel/obra/estado válidos, invariantes de `RF-007` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-008 | `RPC devolucao` | Papel/obra/estado válidos, invariantes de `RF-008` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-009 | `RPC cancelar` | Papel/obra/estado válidos, invariantes de `RF-009` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-010 | `avaliar_periodicidade_epi` | Papel/obra/estado válidos, invariantes de `RF-010` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-011 | `RPC admin de regras` | Papel/obra/estado válidos, invariantes de `RF-011` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-012 | `POST /v1/cadastrar (local)` | Papel/obra/estado válidos, invariantes de `RF-012` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-013 | `POST /v1/verificar (local), biometria-real` | Papel/obra/estado válidos, invariantes de `RF-013` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-014 | `registrar_recebimento_epi_biometrico` | Papel/obra/estado válidos, invariantes de `RF-014` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-015 | `sincronizacao-offline (legado sob revisão)` | Papel/obra/estado válidos, invariantes de `RF-015` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-016 | `registrar_contingencia_epi` | Papel/obra/estado válidos, invariantes de `RF-016` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-017 | `consulta retiradas` | Papel/obra/estado válidos, invariantes de `RF-017` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-018 | `triggers SQL; contratos de retificacao pendentes` | Papel/obra/estado válidos, invariantes de `RF-018` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-019 | `admin/RLS` | Papel/obra/estado válidos, invariantes de `RF-019` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-020 | `sincronizar_acessos_apdata (receptor)` | Papel/obra/estado válidos, invariantes de `RF-020` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-021 | `ingestao SIGOB candidata` | Papel/obra/estado válidos, invariantes de `RF-021` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-022 | `snapshot de custos SIGOB candidato` | Papel/obra/estado válidos, invariantes de `RF-022` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-023 | `conciliacao SIGOB candidata` | Papel/obra/estado válidos, invariantes de `RF-023` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-024 | `RPC dashboard` | Papel/obra/estado válidos, invariantes de `RF-024` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-025 | `RPC comparativo` | Papel/obra/estado válidos, invariantes de `RF-025` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-026 | `triggers/RPC vale` | Papel/obra/estado válidos, invariantes de `RF-026` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-027 | `RPC decisao vale` | Papel/obra/estado válidos, invariantes de `RF-027` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-028 | `enviar-vale-desconto / Resend` | Papel/obra/estado válidos, invariantes de `RF-028` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-029 | `RPC emissao documento` | Papel/obra/estado válidos, invariantes de `RF-029` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-030 | `RPC auditoria/invalidação` | Papel/obra/estado válidos, invariantes de `RF-030` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-031 | `RPC verificacao documento` | Papel/obra/estado válidos, invariantes de `RF-031` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-032 | `importacao admin existente` | Papel/obra/estado válidos, invariantes de `RF-032` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-033 | `storage local + sync prevista` | Papel/obra/estado válidos, invariantes de `RF-033` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-034 | `consultas paginadas candidatas` | Papel/obra/estado válidos, invariantes de `RF-034` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-035 | `camada de consulta e estados frontend` | Papel/obra/estado válidos, invariantes de `RF-035` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-036 | `inventario/portabilidade, sem API definida` | Papel/obra/estado válidos, invariantes de `RF-036` | ID/status ou erro categorizado sem efeito parcial |
| FUNC-037 | `eventos SQL/logs` | Papel/obra/estado válidos, invariantes de `RF-037` | ID/status ou erro categorizado sem efeito parcial |

**Contrato de erro recomendado, sem impor payload técnico neste momento:** diferenciar credencial inválida, sessão ausente/expirada, acesso negado, recurso não encontrado, validação de entrada, conflito concorrente, indisponibilidade externa, timeout e resposta parcial. Preservar correlação e idempotência sem revelar stack, secrets ou informações biométricas sensíveis.

## 14. Impacto funcional no frontend — lote de Lovable e dependências

**Elegíveis para proposta de correção somente visual no Lovable, após aprovação dos requisitos e sem alterar SQL/backend:**
| Lote | Tela/tema | Melhoria proposta | Critério e limite |
|---|---|---|---|
| UI-01 | Global/listas | Loading/empty/error/forbidden/not-found diferenciados | Pode corrigir estados de UI; não mascarar falha de dados |
| UI-02 | `/dashboard` | Identificar custo ausente, período, origem e erro RPC | Não alterar cálculo financeiro |
| UI-03 | `/solicitacoes`, `/retiradas`, `/auditoria` | Interface de filtros e indicação de paginação | Paginação real depende de consulta/API completa; não simular total |
| UI-04 | Biometria | Corrigir cópias que mencionem assinatura digital/offline como caminho atual | Não alterar motor nem aceitar demo |
| UI-05 | Solicitação e estoque | Tornar transições e justificativas visualmente claras | Não criar transições não homologadas |
| UI-06 | Offline | Diferenciar local/fila/sincronizado/proibido | Não reativar fila legada de aceites |
| UI-07 | Importação | Exibir sucesso parcial e rejeições quando API informar | Não alterar processamento em lote |
| UI-08 | Documentos e impressão | Tokens, fonte, A4 multipágina e consistência visual | Não alterar evidências nem hashes |
| UI-09 | AppLayout e acessibilidade | Foco, contraste, teclado, mobile e mensagem de permissão | Menu não substitui acesso server-side |
| UI-10 | Formulários/confirmar | Desabilitar clique durante request; erro e recuperação | Não prometer idempotência sem serviço garantir |

**Não autorizados nesta etapa por padrão:** editar migrations, RLS, funções SQL, Edge Functions, cadastro biométrico, lógica antifraude, cálculo de Vale, custos, importadores, conectores, politicas de acesso, Storage, deploy corporativo ou integrações externas. Se um ajuste visual depender de regra, marcar `BLOQUEADO_POR_DEPENDENCIA` e separar o trabalho.

## 15. Impacto funcional no backend e serviços

O sistema já tem backend gerenciado reportado. As responsabilidades técnicas futuras devem **auditar e evoluir**, e não substituir automaticamente:
- Controle de sessão, perfil ativo, obra e segregação financeira em políticas/RPCs.
- Máquina de estados, unicidade de retirada/aceite e idempotência de tokens.
- Validação de fornecedor biométrico, antifraude/prova de vida e inutilização de caminhos antigos para novos recebimentos.
- Histórico imutável, versionamento de regras/custos e correção auditada.
- Integradores Apdata e SIGOB com contratos, reprocessamento, monitoramento e conciliação.
- E-mail com estados corretos de aceite, entrega/bounce, recuperação idempotente e persistência confiável.
- Geração de documentos verificáveis e Storage com acesso restrito.
- Paginação/consulta completa e distinção de erro/ausência.

**Jobs e eventos candidatos:** recepção de lotes corporativos, conciliação de custo/movimentação, encaminhamento de Vale, registro de tentativas, monitoramento de integrações. Frequência, processamento e arquitetura assíncrona não foram definidos.

## 16. Impacto em banco, infraestrutura e ambiente

**Banco:** assegurar replay de migrations, integridade de índices únicos, RLS, proteção por triggers, snapshots históricos, compatibilidade com Auth/Storage e restauração testada. Auditoria detectou cadeia potencialmente problemática de migrations e ausência de replay independente.

**Infraestrutura:** o serviço biométrico por estação, conectividade e modo offline não são detalhes cosméticos. Avaliar disponibilidade, certificados, autenticação do agente local, política de câmera, dispositivos homologados e continuidade. Documentar backups de dados e anexos, restore, saúde de funções, logs e alertas.

**Portabilidade:** não basta exportar o frontend; inventariar funções SQL, triggers, policies, roles, buckets, links assinados, funções Deno, chaves/secret refs, dependências do runtime e proteção dos dados. A adoção futura de `frontend/` e `backend/` próprios é decisão de arquitetura, não parte deste documento funcional.

## 17. Integrações externas e sistemas corporativos

| Integração | Função esperada | Falha/recuperação | Situação reportada |
|---|---|---|---|
| Apdata | Colaboradores, R.E., Folha, obra, transferências, fotos quando disponíveis, administrativo | Preservar MANUAL, rejeitar dados inválidos, reprocessar idempotente | Receptor parcial, coletor ausente |
| SIGOB catálogo/CA | Código, descrição, unidade, CA oficial | Última sincronização identificada; pendência em dados inválidos | Espelho presente, ingestão faltante |
| SIGOB custo/movimento | Custos por entrega, saldo/movimentações, conciliação | Não alterar entrega, apresentar custo pendente, evitar movimento duplicado | Conector/consiliação não comprovados |
| Biometria | Cadastro/verificação online, identidade, prova de vida e verificação exclusiva da retirada | Bloquear aceite digital e orientar contingência física | Serviço local dependente de estação; piloto |
| Provedor de e-mail | PDF de Vale não abonado ao Administrativo | Distinguir API aceitou de e-mail entregue; retry idempotente | Código Resend presente; entrega não testada |
| Cloud gerenciado | Sessão, banco, funções e evidências privadas | Preservar dependências até decisão de arquitetura | Base atual relatada, sem portabilidade validada |

## 18. Distribuição pública, motion e IA

A Central é sistema interno. A única rota pública relatada de interesse funcional é a verificação mínima de protocolo, que requer proteção contra enumeração e exposição de dados pessoais. Não há justificativa registrada para campanhas de aquisição, SEO ou rastreamento de conversão.

Motion/microinterações são opcionais e instrumentais: carregamento, progresso, validação, sucesso, erro, reconexão e estados de câmera. Nunca devem substituir feedback textual, produzir risco de distração no recebimento ou ignorar preferência por movimento reduzido. Não há necessidade comprovada de biblioteca de animação complexa.

O projeto não apresentou evidência de necessidade de agente de IA, chat generativo, RAG ou orquestração de ferramentas. Reconhecimento facial é integração biométrica específica, não justificativa para acrescentar IA generativa.

## 19. Mocks, legado e cenários de validação

| Sinal relatado | Categoria | Consequência funcional | Encaminhamento |
|---|---|---|---|
| Adapter de biometria demonstrativa | SIMULADO | Não comprova identidade real | Rotular e impedir uso como aceite produtivo |
| Antifraude do handler biométrico | PILOTO/EXPERIMENTAL | Prova de vida não homologada | Homologar motor/política |
| Fila antiga de sincronização de aceite | LEGADO OPERACIONAL | Pode contrariar biometria online | Decidir desativação para novos registros |
| Assinatura digital antiga executável | LEGADO OPERACIONAL | Entrada alternativa de aceite | Restringir após decisão, preservando história |
| Inicialização com objetos financeiros zerados | HARDCODED DE ESTADO | Erro pode parecer custo zero real | Estados honestos de erro/sem dados |
| Limite fixo de 500 registros | HARD LIMIT | Consulta pode omitir histórico | Paginação completa, API/consulta adequada |
| Textos antigos de biometria | CÓPIA OBSOLETA | Usuário recebe orientação incorreta | Revisão de mensagens no Lovable |
| Fonte e cores diretas em documentos | INCONSISTÊNCIA VISUAL | Impressão/identidade incoerentes | Revisão visual sem mudar conteúdo histórico |

**Plano mínimo de cenários sintéticos:** solicitação multitem, duas pessoas atendendo o mesmo pedido, retorno ao TST, estoque ausente, tentativa de cancelamento de concluída, transferência Apdata preservando MANUAL, demonstração biométrica rejeitada, face divergente, verificação expirada, mesma verificação em duas retiradas, offline, contingência com anexo inválido, custo ausente/alterado, comparativo após transferência, Gestor de obra alheia, reenvio de e-mail, documento invalidado, consulta além de 500 e falha de consulta mostrando erro real.

## 20. Mensagens, erros, datas, valores e localização

**Mensagens candidatas** foram especificadas individualmente em `FUNC-001` a `FUNC-037`. Uma revisão de linguagem operacional e acessibilidade deve padronizá-las. Não demonstrar dados sensíveis, erros SQL/stack, tokens, embeddings ou conteúdo bruto de biometria ao usuário.

| Informação | Regra de apresentação candidata |
|---|---|
| Datas/hora | Exibir fuso local operacional e registrar instante inequívoco na persistência; padrão técnico ainda a definir |
| Data real de contingência | Exibir distintamente da data do cadastro posterior |
| Valores financeiros | BRL (R$) somente para papéis autorizados; ausência ≠ zero |
| Percentuais/indicadores | Mostrar base de cálculo e quantidade analisada, quando pertinente |
| Obra | Sempre explicitar escopo/filtro, especialmente em dashboards |
| Periodicidade | Informar EPI, severidade, referência temporal e regra aplicada, sem prometer norma não aprovada |
| CA | Preservar referência do material na data da entrega; não substituir por catálogo atual |
| Documento | Protocolo, versão/status, data de emissão e referência de verificabilidade |
| Bio | Mostrar apenas aprovado/negado/expirado/indisponível com orientação, sem expor template |
| Offline | Indicar data de cache e se o registro foi salvo localmente ou no servidor |
| E-mail | Separar criado, enviado à API, entregue (com prova) e falhou |

## 21. Matriz executável: funcionalidade → fluxo → estado → operação → entidade → teste

| Funcionalidade | Fluxo principal | Estado crítico | API/RPC relatada/candidata | Entidade de referência | Teste planejado |
|---|---|---|---|---|---|
| FUNC-001 | Autenticação e acesso corporativo | loading/error/forbidden; success | `Cloud Auth / perfil` | `profiles` | `TST-001` |
| FUNC-002 | Restringir operações por perfil e obra | loading/error/forbidden; success | `RLS/tem_acesso_obra` | `profiles,usuarios_obras,obras` | `TST-002` |
| FUNC-003 | Cadastrar solicitação de EPIs | loading/error/forbidden; offline | `criar_solicitacao_epi` | `solicitacoes_epi,solicitacao_epi_itens` | `TST-003` |
| FUNC-004 | Acompanhar solicitações e estados | loading/error/forbidden; success | `consulta de solicitacoes` | `solicitacoes_epi,solicitacao_epi_eventos` | `TST-004` |
| FUNC-005 | Corrigir e reenviar devolução | loading/error/forbidden; success | `atualizar_solicitacao_epi` | `solicitacoes_epi,solicitacao_epi_itens,solicitacao_epi_eventos` | `TST-005` |
| FUNC-006 | Iniciar atendimento no Almoxarifado | loading/error/forbidden; success | `RPC iniciar atendimento` | `solicitacoes_epi,retiradas,retirada_itens` | `TST-006` |
| FUNC-007 | Registrar falta de estoque e liberação | loading/error/forbidden; success | `RPCs de estoque` | `solicitacoes_epi,solicitacao_epi_eventos` | `TST-007` |
| FUNC-008 | Devolver ao TST para correção | loading/error/forbidden; success | `RPC devolucao` | `solicitacoes_epi,solicitacao_epi_eventos` | `TST-008` |
| FUNC-009 | Cancelar solicitação conforme estado | loading/error/forbidden; success | `RPC cancelar` | `solicitacoes_epi,solicitacao_epi_eventos` | `TST-009` |
| FUNC-010 | Consultar e avaliar periodicidade | loading/error/forbidden; success | `avaliar_periodicidade_epi` | `epi_periodicidades,retirada_item_controle` | `TST-010` |
| FUNC-011 | Gerenciar periodicidade e severidade | loading/error/forbidden; success | `RPC admin de regras` | `epi_periodicidades,obras` | `TST-011` |
| FUNC-012 | Cadastrar referência facial quando necessário | loading/error/forbidden; offline | `POST /v1/cadastrar (local)` | `biometria_cadastros,colaboradores` | `TST-012` |
| FUNC-013 | Verificar identidade facial no recebimento | loading/error/forbidden; offline | `POST /v1/verificar (local), biometria-real` | `biometria_verificacoes,biometria_vinculos_aceite` | `TST-013` |
| FUNC-014 | Concluir retirada com único aceite | loading/error/forbidden; offline | `registrar_recebimento_epi_biometrico` | `retiradas,retirada_itens,aceites_epi,biometria_vinculos_aceite` | `TST-014` |
| FUNC-015 | Bloquear aceite digital offline | loading/error/forbidden; offline | `sincronizacao-offline (legado sob revisão)` | `preparacoes_offline,retiradas,aceites_epi` | `TST-015` |
| FUNC-016 | Registrar entrega física em contingência | loading/error/forbidden; offline | `registrar_contingencia_epi` | `contingencia_documentos,retiradas,solicitacoes_epi` | `TST-016` |
| FUNC-017 | Consultar histórico operacional de retiradas | loading/error/forbidden; success | `consulta retiradas` | `retiradas,retirada_itens` | `TST-017` |
| FUNC-018 | Preservar histórico de entrega | loading/error/forbidden; success | `triggers SQL; contratos de retificacao pendentes` | `retiradas,retirada_item_controle,retirada_item_custos` | `TST-018` |
| FUNC-019 | Administrar perfis e vínculos por obra | loading/error/forbidden; success | `admin/RLS` | `profiles,usuarios_obras,obras` | `TST-019` |
| FUNC-020 | Sincronizar colaboradores e vínculos via Apdata | loading/error/forbidden; success | `sincronizar_acessos_apdata (receptor)` | `colaboradores,usuarios_obras,obras` | `TST-020` |
| FUNC-021 | Atualizar catálogo, CA e descrição via SIGOB | loading/error/forbidden; success | `ingestao SIGOB candidata` | `catalogo_epi_sigob,retirada_itens` | `TST-021` |
| FUNC-022 | Capturar custo SIGOB por entrega | loading/error/forbidden; success | `snapshot de custos SIGOB candidato` | `retirada_item_custos,retirada_itens` | `TST-022` |
| FUNC-023 | Conciliar movimentos/estoque com SIGOB | loading/error/forbidden; success | `conciliacao SIGOB candidata` | `retirada_itens,catalogo_epi_sigob` | `TST-023` |
| FUNC-024 | Exibir indicadores financeiros por obra | loading/error/forbidden; success | `RPC dashboard` | `retirada_item_custos,retiradas,obras` | `TST-024` |
| FUNC-025 | Comparar custos por função e obra | loading/error/forbidden; success | `RPC comparativo` | `colaboradores,obras,retirada_item_custos` | `TST-025` |
| FUNC-026 | Gerar Vale Desconto por perda | loading/error/forbidden; success | `triggers/RPC vale` | `vales_desconto,vale_desconto_itens` | `TST-026` |
| FUNC-027 | Decidir abono ou não abono de Vale | loading/error/forbidden; success | `RPC decisao vale` | `vales_desconto,vale_desconto_eventos` | `TST-027` |
| FUNC-028 | Emitir e encaminhar Vale não abonado | loading/error/forbidden; success | `enviar-vale-desconto / Resend` | `vale_desconto_encaminhamentos,documentos` | `TST-028` |
| FUNC-029 | Emitir ficha consolidada por colaborador | loading/error/forbidden; success | `RPC emissao documento` | `documentos_epi_emitidos,documento_epi_aceites` | `TST-029` |
| FUNC-030 | Auditar aceites, substituições e integridade | loading/error/forbidden; success | `RPC auditoria/invalidação` | `aceites_epi,aceite_invalidacoes,eventos_aceite` | `TST-030` |
| FUNC-031 | Verificar documento por protocolo público | loading/error/forbidden; success | `RPC verificacao documento` | `documentos_epi_emitidos,eventos_documento` | `TST-031` |
| FUNC-032 | Importar colaboradores sob controle | loading/error/forbidden; success | `importacao admin existente` | `colaboradores,obras` | `TST-032` |
| FUNC-033 | Exibir status de conectividade e pendências | loading/error/forbidden; offline | `storage local + sync prevista` | `preparacoes_offline` | `TST-033` |
| FUNC-034 | Consultar dados com paginação completa | loading/error/forbidden; success | `consultas paginadas candidatas` | `solicitacoes_epi,retiradas,aceites_epi` | `TST-034` |
| FUNC-035 | Apresentar falhas operacionais diferenciadas | loading/error/forbidden; success | `camada de consulta e estados frontend` | `não se aplica` | `TST-035` |
| FUNC-036 | Preservar integridade na exportação e transição | loading/error/forbidden; success | `inventario/portabilidade, sem API definida` | `metadados e configurações existentes` | `TST-036` |
| FUNC-037 | Produzir rastreabilidade técnica e operacional | loading/error/forbidden; success | `eventos SQL/logs` | `solicitacao_epi_eventos,eventos_aceite,vale_desconto_eventos` | `TST-037` |

## 22. Critérios de aceite e matriz de testes prioritários

**Critérios unitários por função** estão em cada seção `FUNC-xxx`. Esta matriz agrupa validações transversais que precisam existir antes de produção:
| Pacote | Funcionalidades | Condição mínima para homologar |
|---|---|---|
| QA-AUTH | 001,002,019,020 | Negativas por perfil/obra, sessão inválida, acesso direto e preservação MANUAL |
| QA-REQ | 003–009 | Idempotência, estados, correção versionada e ausência de gravação parcial |
| QA-PRAZO | 010,011,018,025 | Histórico temporal estável e referências definidas pelo SMS |
| QA-BIO | 012–016 | Motor real homologado, biometria exclusiva, offline proibido, contingência distinta |
| QA-DADOS | 017,021–025,034 | Completeness de lista >500, CA/custo oficial, sigilo financeiro, comparativos íntegros |
| QA-VALE | 026–028 | Não bloquear EPI, decisão autorizada, custo correto, entrega e-mail rastreável |
| QA-DOC | 029–031,037 | Protocolo, invalidação, substituição, confidencialidade e trilha de auditoria |
| QA-UX | 004,024,032–035 | Loading/empty/error/partial/forbidden e recuperação, acessibilidade e responsividade |
| QA-PORT | 036 | Exportação íntegra, replay, backup, restore, acesso e serviços preservados |

**Notas de teste:** os IDs `TST-*` são cenários planejados herdados do catálogo, não casos executados. Testes com biometria/dados corporativos devem ocorrer somente com autorização, ambiente preparado e dados compatíveis com segurança e privacidade. O teste de falha não deve disparar envio real ao Administrativo sem aprovação.

## 23. Decisões pendentes, riscos e gates de maturidade

| Gate | Condição | Estado |
|---|---|---|
| G-01 | Responsável funcional aprova jornada, atores e estados | PENDENTE |
| G-02 | SMS define periodicidade, retirada anterior e política de histórico | PENDENTE |
| G-03 | TI/Produto resolve aceites legados e motor biométrico | PENDENTE |
| G-04 | Gestão/RH/Jurídico define ciência/decisão de Vale sem retenção do EPI | PENDENTE |
| G-05 | Apdata/SIGOB confirmam contratos e política de correção de dados | PENDENTE |
| G-06 | Segurança/Privacidade aprova tratamento de dados biométricos e retenção | PENDENTE |
| G-07 | Requisitos de interface para Lovable aprovados e isolados de backend | PENDENTE |
| G-08 | Implementação/retestes da interface com evidências | NÃO INICIADO NESTE DOCUMENTO |
| G-09 | Exportação e conferência técnica independente | NÃO INICIADO NESTE DOCUMENTO |
| G-10 | Homologação de ponta a ponta, segurança, integração, restauração e produção | NÃO INICIADO |

**Maturidade funcional global candidata:** **nível 3/5** para especificação do comportamento, com bloqueios que impedem implementação irrestrita. Funções dependentes de biometria, histórica de custos, política de Vale e conectores empresariais permanecem nível 2–3 até decisões/validações. Nível 5 e “produção pronta” **não demonstrados**.

## 24. Checklist de revisão e critérios de aceite do documento

- [x] Cobertura explícita de `RF-001` a `RF-037`, com `FUNC-001` a `FUNC-037`.
- [x] Todos os fluxos possuem principal, alternativo e exceção, pré/pós-condições, atores e mensagens.
- [x] Critérios e testes de cada funcionalidade possuem IDs rastreáveis.
- [x] Foi indicada a origem do requisito, evidência técnica relatada e estado de aprovação.
- [x] Permissões, dados, telas, APIs/RPCs e handoffs foram ligados por identificadores.
- [x] Biometria demonstrativa não foi confundida com reconhecimento real.
- [x] Offline não foi tratado como aceite digital permitido.
- [x] SIGOB e Apdata foram descritos como integrações pendentes, não como conectores prontos.
- [x] O backend atual foi considerado existente e passível de evolução.
- [x] Limites de correção visual no Lovable foram explicitados.
- [x] Motion e IA foram avaliados sem criar demanda fictícia.
- [ ] Validar regras ambíguas e responsáveis com SMS, Gestão, RH, TI e Segurança.
- [ ] Obter aprovação funcional formal e hierarquia de prioridades do release.
- [ ] Confrontar assinaturas finais de RPC/SQL com código real exportado.
- [ ] Validar casos de teste reais/automatizados e evidências de execução.
- [ ] Definir parâmetros operacionais e métricas mensuráveis com a MCM.
- [ ] Aprovar e executar apenas melhorias visuais permitidas no Lovable.

## 25. Roteiros neutros de revisão e controle de mudança

### 25.1 Revisão por negócio

> Examine o comportamento de `FUNC-001` a `FUNC-037` para confirmar quem executa cada etapa, os estados permitidos, a proibição de custos ao operacional, a obrigatoriedade de biometria online e a continuidade da entrega de EPI diante do Vale. Classifique cada divergência como decisão pendente, requisito ajustado ou evidência necessária. Não altere o sistema durante esta revisão.

### 25.2 Revisão de interface no Lovable, após aprovação

> Compare as rotas e componentes atuais com o mapa de estados e os lotes UI-01 a UI-10. Gere primeiro uma lista de alterações **somente de apresentação**, com evidência de arquivos e risco de regressão. Não altere banco, migrations, RLS, Auth, funções Deno/SQL, serviços biométricos, regras de cálculo, integrações ou configurações. Aguarde aprovação por lote antes de executar.

### 25.3 Revisão de segurança e integrações

> Verifique com evidência independente a autorização por obra, sigilo financeiro, unicidade biométrica, exposição pública mínima, histórico e idempotência de integrações. Use ambiente seguro e dados sintéticos. Registre achados sem executar movimentos corporativos reais.

## 26. Organização documental recomendada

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
└── decisions/
    └── decision-log.md
```
**A estrutura acima é sugestão de organização documental futura, não instrução para criar/modificar arquivos no Lovable agora.**

## 26.1. Pontos de consistência identificados nas referências do catálogo

**Revisão cruzada necessária antes de aprovação:** no catálogo R-01, `RF-012` e `RF-013` apontam para `RI-005`, mas a tabela de integrações identifica `RI-004` como biometria e `RI-005` como provedor de e-mail. O mesmo catálogo associa `RF-028` a `RI-001` e `RI-006`, embora também dependa do envio de e-mail (`RI-005`). As referências originais foram preservadas nas especificações para manter rastreabilidade; **não houve renumeração silenciosa**. Solicita-se revisar e aprovar a correção desses vínculos no catálogo de requisitos e refletir a decisão aqui.

**Outras verificações de consistência:** confirmar nomes exatos de tabelas/eventos no Cloud após exportação, parâmetros efetivos de RPCs, estado do cadastro biométrico local, conteúdo real dos relatórios de importação e abrangência de papéis para consulta de históricos. APIs e tipos deste documento são indicadores funcionais, não garantias de assinatura.

## 27. Boas práticas e responsabilidades de handoff

- **Produto/SMS:** validar regras, prioridade, histórico de periodicidade e invariantes de entrega.
- **TST/Almoxarife:** testar jornadas reais, modo offline, falta de estoque, biometria e contingência.
- **Gestão/RH/Jurídico:** aprovar fluxo do Vale e limites de processamento financeiro.
- **UX/Frontend:** estados, formulários, responsividade, impressão, acessibilidade e cópia operacional.
- **TI/Engenharia:** validar RLS, transações, idempotência, funções SQL/Edge e integração sem reescrita automática.
- **Apdata/SIGOB:** fornecer contratos, origem, temporalidade, autenticação e conciliação dos dados.
- **Segurança/Privacidade:** revisão LGPD, proteção biométrica, Storage, eventos e limites de exposição.
- **Qualidade:** planejar e executar negativos, concorrência, regressão e fluxos ponta a ponta.
- **Infraestrutura:** inventariar Cloud, backup/restore, serviço facial e exportação segura.

Nenhuma indicação de módulo futuro é autorização de desenvolvimento. Alterações em regras críticas e integração requerem aprovação formal e registro de decisão.

## 28. Conclusão, critérios de passagem e próximos passos

A especificação cobre **37 funcionalidades candidatas**, conectadas a requisitos de negócio e a componentes/entidades do estado atual relatado. Seu propósito é preparar decisões funcionais e uma evolução visual controlada, **não declarar prontidão de produção**.

**Próximo recorte de trabalho recomendado:**

1. Validar as decisões funcionais mais críticas com responsáveis da MCM, especialmente aceite biométrico, histórico temporal e Vale Desconto.
2. Preparar o Design System e a especificação do frontend a partir dos requisitos `RX-001` a `RX-018` e das funcionalidades aqui detalhadas.
3. Gerar propostas específicas de correção de UX/UI no Lovable, com escopo e evidências por lote, sem alterar regras/serviços.
4. Testar desktop, tablet, mobile, impressão e estados de erro/reconexão após cada lote.
5. Só depois exportar o código e inventariar Auth, SQL, RLS, Storage, funções e integrações para a engenharia corporativa.

**Status deste documento:** EM REVISÃO. O preenchimento documental está concluído, mas aprovações, provas de funcionamento e decisões de engenharia não estão.

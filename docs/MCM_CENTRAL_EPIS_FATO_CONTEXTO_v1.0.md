# CENTRAL DE EPIs MCM — FATO E CONTEXTO DO PROJETO

> **Identificação:** MCM-CTX-001  
> **Versão:** 1.0  
> **Data:** 12/11/2026  
> **Status:** EM REVISÃO — sujeito à validação do responsável funcional e da equipe técnica  
> **Organização:** MCM  
> **Natureza:** diagnóstico de contexto estratégico, operacional, técnico e experiencial  
> **Fase:** evolução de aplicação existente no Lovable, anterior à exportação para repositório corporativo  
> **Responsável pela elaboração:** consolidação assistida a partir dos insumos recebidos  
> **Aprovadores:** responsável de produto/idealizador, SMS e TI — nomes e aceite ainda não identificados

## 0. Metadados, fontes e critérios de evidência

Este documento identifica **o fato gerador e o contexto** da Central de EPIs da MCM. Não equivale à aprovação do escopo final, de soluções técnicas, de regras ainda controvertidas ou de implantação em produção.

### Fontes documentais

| Ref. | Fonte | Conteúdo utilizado | Grau de comprovação |
|---|---|---|---|
| Q-01 | Questionário respondido pelo idealizador | Objetivo, dores, perfis, capacidades desejadas, regras, integrações, limitações e critério de conclusão | **Declaração funcional**; não é prova de comportamento implementado |
| A-01 | Auditoria técnica produzida pelo Lovable em 12/11/2026 | Estruturas, telas, tabelas, funções, caminhos de código, lacunas e riscos | **Relato técnico com evidências indicadas**, pendente de verificação independente |
| D-01 | Diagnóstico técnico consolidado da Central de EPIs MCM, v1.0 | Síntese e análise de divergências de Q-01 × A-01 | **Consolidação documental**, em revisão |
| E-01 | Direcionamento de execução definido para este projeto | Priorizar definição funcional, experiência e correções no Lovable antes da exportação ao GitHub da MCM | **Decisão de encaminhamento confirmada** |

**Categorias utilizadas:** `DECLARADO`, `RELATADO_EM_AUDITORIA`, `INFERIDO`, `HIPOTESE`, `RECOMENDADO`, `NAO_IDENTIFICADO`, `REQUER_DECISAO`.

**Condição de evidência:** referências a arquivos e linhas da aplicação foram fornecidas por A-01 e ainda não foram verificadas por leitura independente do código exportado. Relatos de implementação não comprovam homologação ponta a ponta.

```yaml
document:
  id: "MCM-CTX-001"
  title: "Central de EPIs MCM — Fato e Contexto do Projeto"
  version: "1.0"
  status: "em_revisao"
  date: "2026-11-12"
  owner: "a_definir"
  approvers: ["responsavel_funcional_a_definir", "sms_a_definir", "ti_a_definir"]
  source_documents: ["Q-01", "A-01", "D-01", "E-01"]
  environment: "Lovable e serviços gerenciados; sem exportacao ao GitHub ate o momento"
  confidence:
    functional_intent: "alta_como_declaracao"
    reported_technical_inventory: "media_alta_sujeita_a_conferencia"
    operational_readiness: "nao_demonstrada"
```

## 1. Quando e por que este diagnóstico é necessário

A Central de EPIs nasce da necessidade, declarada pelo idealizador, de substituir uma operação fragmentada — solicitações, retiradas, fichas assinadas, acompanhamento de periodicidade e informações financeiras distribuídas — por um processo digital integrado e auditável.

A solução já foi iniciada no Lovable. A auditoria reporta uma aplicação que ultrapassou o estágio de protótipo visual: há frontend, autenticação, persistência em PostgreSQL, regras transacionais e funções gerenciadas. O problema atual, portanto, possui duas dimensões distintas:

1. **Operacional e funcional:** assegurar que a Central realmente atenda ao processo de EPIs da MCM e às regras declaradas pelo idealizador.
2. **De evolução tecnológica e operacional:** transformar a aplicação existente em uma solução corporativa confiável, com integrações, segurança, testes, governança e controle sobre seu ciclo de vida.

Esta etapa deve fundamentar o brief, a investigação de hipóteses, a formalização de requisitos e a especificação dos fluxos, sem antecipar decisões de implementação.

### 1.1 Relação com o diagnóstico de estado atual

A-01 relata **13 telas de conteúdo, 32 tabelas com RLS, 31 arquivos de migration, quatro buckets privados e duas funções externas em código**. Também relata:

- Autenticação e controles de acesso por perfil/obra apoiados em funções e políticas do banco.
- Fluxos de solicitação, atendimento, retirada, documentos e Vales Desconto com persistência.
- Integrações Apdata e SIGOB parcialmente preparadas, mas sem conectores completos comprovados.
- Biometria dependente de serviço local externo, com antifraude experimental.
- Caminhos legados de aceite/assinatura ainda executáveis.
- Riscos de recálculo de classificações históricas e de atualização de custos.
- Listagens limitadas a 500 registros e falhas de consulta potencialmente apresentadas como listas vazias.
- Ausência identificada de suíte de testes automatizada e de avaliação atual profunda de segurança.

**Importante:** estas observações são resultados **relatados pelo Lovable**; a validação independente ocorrerá após acesso ao código e aos ambientes apropriados. Não é adequado assumir que o projeto não possui backend nem que está homologado para operação corporativa.

### 1.2 Sinais de repositório e infraestrutura

A aplicação está atualmente no Lovable. Foi decidido **consolidar primeiro os direcionadores funcionais e de experiência e executar ajustes de frontend/design no Lovable**; depois, exportar o código para um repositório remoto da MCM.

A-01 indica código na raiz, com Bun e TanStack Start/Router, integrações com serviços gerenciados e funções SQL/Edge Functions. O eventual uso futuro de repositório com `/frontend` e `/backend`, Docker, PostgreSQL próprio e pipelines requer análise de compatibilidade e plano de preservação: **não é uma decisão automática de reescrever as regras já existentes**.

### 1.3 Registro de decisões

Decisões que alterem escopo, regras, arquitetura, integração, segurança, priorização ou entrega deverão constar de `docs/decisions/decision-log.md`. Nesta versão, os registros são **propostos para revisão**; somente a sequência de execução E-01 é decisão já declarada.

### 1.4 Separação entre fato, hipótese, decisão, requisito e solução

| Categoria | Exemplo contextual | Tratamento |
|---|---|---|
| Fato declarado | O idealizador informa necessidade de gestão integrada das entregas e de controle por obra. | Registrar como intenção/necessidade de negócio. |
| Fato relatado em auditoria | Há RPCs, dados persistentes e funções de negócio no Cloud. | Registrar com referência, pendente de inspeção independente. |
| Hipótese | A integração em um fluxo único reduzirá retrabalho e divergências. | Validar com usuários e métricas reais. |
| Decisão | Corrigir interface no Lovable antes de exportar. | Registrar como encaminhamento aprovado. |
| Requisito candidato | Toda entrega digital deve possuir validação biométrica exclusiva. | Formalizar e testar em documentação de requisitos/fluxos. |
| Solução técnica candidata | Migrar parte do backend para serviços próprios. | Avaliar alternativas posteriormente; não assumir como fechado. |

### 1.5 Sinais de capacidades especializadas

- **Microinterações:** feedback de validação, erros, espera, resultados de importação, biometria e modo offline merecem revisão de UX; não há prova de necessidade de uma camada de animação complexa.
- **IA:** a presença de biometria facial **não comprova** agentes, modelos generativos, RAG, ferramentas ou orquestração de IA. Não há justificativa para incluir essas capacidades no escopo sem uma necessidade funcional comprovada.
- **Distribuição pública:** é um sistema corporativo interno. A rota pública de verificação de documento exige controle de exposição e privacidade, não uma estratégia de aquisição/SEO.

## 2. Entradas estruturadas — contexto preenchido

```yaml
context:
  origin: "Iniciativa interna da MCM, idealizada e prototipada no Lovable"
  trigger: "Fragmentacao de solicitacoes, entregas, fichas fisicas, controles e custos de EPIs"
  requester: "Idealizador do sistema; nome e papel decisorio nao informados"
  date_detected: "NAO_IDENTIFICADO"
  classification: "Projeto interno / Evolucao de sistema existente / Integracoes"
  priority: "Alta, proposta para validacao"
  maturity_level: "Demanda com prototipo funcional parcial; operacao nao homologada"
  confidence_level: "Alta na intencao de negocio; media na implementacao reportada"

fact_context_blueprint:
  trigger: "Centralizar e tornar auditavel o ciclo de solicitacao, entrega e registro de EPIs"
  problem_type: "Dor operacional e oportunidade de integracao"
  strategic_context: "Melhorar rastreabilidade, governanca e visibilidade dos custos de EPI nas obras"
  experience_context: "TST, Almoxarife, SMS e Gestores precisam de jornadas distintas e confiaveis"
  technical_context: "Aplicacao Lovable com regras e persistencia existentes, mas integracoes e homologacao incompletas"
  affected_users: ["TST", "Almoxarife", "SMS", "Gestor de Obra"]
  affected_journeys:
    - "Solicitacao e correcao"
    - "Atendimento, biometria e aceite"
    - "Contingencia e historico"
    - "Consulta gerencial e Vale Desconto"
    - "Administracao de acessos"
  evidence_summary:
    - "Q-01: declaracoes do idealizador"
    - "A-01: diagnostico do codigo e de metadados em 12/11/2026"
  root_cause_summary: "Fragmentacao operacional declarada; causas especificas ainda carecem de observacao in loco"
  impact_if_ignored: "Risco de divergencia entre entregas, evidencias, acessos, periodos e custos"
  opportunity_or_risk: "Digitalizacao integrada com preservacao de dados e controles sensiveis"
  priority: "Alta, sujeita a aprovacao"
  confidence_level: "Media global"
  next_documents_required:
    - "Brief Mestre"
    - "Discovery Tecnica e Estrategica"
    - "Requisitos do Sistema"
    - "Especificacao Funcional"
    - "Design System"
    - "Especificacao do Frontend"
    - "Integracoes Corporativas"
    - "Seguranca e Protecao de Dados"
  decisions_required:
    - "Regra uniforme para aceite biometrico e caminhos legados"
    - "Semantica do Vale Desconto e ciencia sem bloquear entrega"
    - "Congelamento ou versionamento de periodicidade e custos historicos"
    - "Criterio de retirada anterior e historico por obra/funcao"
    - "Provedor definitivo de biometria e governanca de dados"
    - "Destino da infraestrutura gerenciada apos exportacao"

current_state_context:
  has_existing_project: true
  state_reference: "D-01"
  source_type: "Lovable"
  current_state_summary: "Frontend e backend gerenciado existentes, com integracao parcial, segundo A-01"
  evidence_status: "RELATADO_EM_AUDITORIA"
  post_lovable_needed: true
  repository_reorganization_needed: "a_avaliar"
  requires_design_system_review: true
  requires_frontend_review: true
  requires_motion_review: "parcial"
  requires_ai_orchestration_review: false

scope_boundary:
  in_scope:
    - "Problema e valor operacional"
    - "Usuarios, jornadas e fontes de dados"
    - "Riscos identificados no estado atual"
    - "Hipoteses, impacto, maturidade e decisoes pendentes"
    - "Sinais para experiencia, requisitos e evolucao tecnica"
  out_of_scope:
    - "Alterar codigo ou banco"
    - "Definir schema final ou contratos definitivos"
    - "Selecionar sem homologacao o fornecedor biometrico"
    - "Aprovar juridicamente retencao ou tratamento de biometria"
    - "Realizar deploy, migracao ou liberacao produtiva"
  open_questions:
    - "Quem aprova formalmente escopo e regras por modulo?"
    - "Quais volumes reais de colaboradores, obras, retiradas e picos?"
    - "Qual frequencia e estrategia de conciliacao das integracoes?"
    - "Quais regras historicas devem ser imutaveis e quais admitem retificacao?"
    - "Qual operacao de contingencia e aceitavel por obra?"
```

## 3. Diagnóstico do fato gerador

### 3.1 Contexto estratégico

**Declaração do idealizador (Q-01):** a MCM deseja centralizar e padronizar o ciclo de EPIs, desde o TST até a entrega pelo Almoxarifado, preservando aceite e histórico, controlando periodicidade de troca e produzindo documentos auditáveis. A iniciativa pretende reduzir tarefas manuais, dar visibilidade a custos e disponibilizar indicadores ao SMS e aos Gestores de Obra.

**Problema central:** dados e evidências necessários ao controle de EPIs estão distribuídos entre etapas manuais, documentos físicos e diferentes sistemas. Isso dificulta rastreabilidade, consultas consolidadas e gestão de custos.

**Valor esperado — ainda não medido:** maior segurança da informação operacional, registros mais consistentes, menor retrabalho, visibilidade por obra e documentação acessível.

**Consequência de não evoluir:** permanece a fragmentação relatada e a aplicação parcial pode gerar falsa sensação de prontidão quando ainda depende de integrações e controles não homologados.

### 3.2 Contexto de experiência

| Público | Necessidade declarada | Atrito/risco a investigar |
|---|---|---|
| TST | Solicitar EPIs por colaborador/obra, acompanhar e corrigir pedidos. | Erros de preenchimento, devoluções, status pouco claros e conectividade. |
| Almoxarife | Conferir, atender, cadastrar referência e confirmar recebimento. | Qualidade da câmera, prova de vida, indisponibilidade de internet, espera e contingência. |
| SMS | Administrar acesso, periodicidade, auditoria, documentos e indicadores. | Governança de exceções, qualidade de evidência, comparações históricas e duplicidades. |
| Gestor de Obra | Consultar custos autorizados e decidir Vales Desconto. | Confiabilidade financeira, recorte por obra e relação entre decisão e conclusão da entrega. |
| Colaborador recebedor | Ser identificado e confirmar recebimento sem login na Central. | Clareza da coleta biométrica e tratamento de falhas de reconhecimento. |
| Administrativo destinatário | Receber documentação de Vales Desconto. | Entrega efetiva de e-mail, documentação e rastreabilidade de encaminhamento. |

As dores acima são hipóteses de experiência derivadas do processo e da auditoria, e devem ser confirmadas com representantes da operação.

### 3.3 Contexto técnico e operacional

**Estado relatado:** a aplicação usa React/TanStack Start, TanStack Router, Vite, serviços gerenciados Supabase/PostgreSQL, RPCs, funções Deno e armazenamento privado. Não é uma aplicação apenas de fachada.

**Lacunas técnicas reportadas mais relevantes:**

- **Aceite digital:** código legado de assinatura/sincronização de aceite ainda executável, apesar da regra de biometria vinculada à retirada.
- **Biometria:** dependência de serviço por estação e antifraude experimental, sem homologação operacional.
- **Apdata/SIGOB:** modelos e receptores parciais, sem ingestão e conciliação corporativa completa comprovada.
- **Histórico:** possíveis recálculos das classificações de periodicidade e alterações em custos após eventos.
- **Consulta:** limite de 500 registros e estados de erro que podem ser interpretados como ausência de informação.
- **Qualidade:** ausência relatada de testes automatizados e de avaliação atual profunda de segurança.
- **Entrega e manutenção:** ausência relatada de pipeline/containerização própria e de recuperação testada.

**Ambientes:** ambiente Lovable/Cloud existente; ambiente corporativo definitivo e disponibilidade de homologação independente não informados.

**Reprodução/comprovação:** requer inspeção independente do repositório exportado e consultas apenas em ambientes autorizados, com testes isolados e dados sintéticos. Não executar movimentações reais nesta fase.

### 3.4 Sinais para estrutura e infraestrutura

A exportação do Lovable e a eventual reorganização em camadas devem preservar funções SQL, RLS, índices, triggers, Auth, Storage, arquivos e históricos. O destino definitivo dos serviços gerenciados, padrões de Docker/CI/CD e ambiente corporativo é **REQUER_DECISAO**. Padronizações não podem ser tratadas como justificativa para regressão ou recriação sem plano.

### 3.5 Sinais de motion, interações e recursos de IA

Os pontos de interface em que feedback é materialmente importante são: login, requisições de dados, cadastro/erro de solicitação, falta de estoque, etapa biométrica, uso offline, upload de ficha e emissão/encaminhamento de Vale. A prioridade é clareza, acessibilidade, carregamento e recuperação, não animação decorativa.

Não se identificou evidência de necessidade de IA generativa ou plataforma de agentes. Biometria deve ser tratada inicialmente como integração especializada sujeita a homologação de segurança, privacidade e disponibilidade.

## 4. Fatos, hipóteses e questões em aberto

### 4.1 Fatos de negócio declarados

1. O público principal é TST, Almoxarife, SMS e Gestor de Obra.
2. Os colaboradores recebedores não precisam possuir conta de acesso.
3. A entrega digital exige biometria aprovada e não reutilizável entre retiradas.
4. A solicitação pode conter vários itens, com retirada e aceite únicos.
5. TST/Almoxarife não devem visualizar nem lançar custos.
6. Movimentações e custos precisam preservar vínculo histórico.
7. Alterações de vínculo por obra devem considerar Apdata, preservando exceções manuais autorizadas pelo SMS.
8. Contingência física com ficha assinada deve continuar disponível.
9. Vale Desconto exige análise gerencial e não deve bloquear a entrega do EPI.
10. Integrações Apdata, SIGOB, biometria e e-mail estão no critério de conclusão do projeto.

### 4.2 Hipóteses que exigem validação

| ID | Hipótese | Evidência atual | Como validar |
|---|---|---|---|
| HIP-01 | Centralização reduzirá retrabalho e buscas manuais. | Dor relatada em Q-01. | Entrevistas e medição de tempo por jornada, antes/depois. |
| HIP-02 | Cadastro biométrico presencial suprirá a ausência de foto no Apdata. | Necessidade declarada, adaptação parcial reportada. | Piloto controlado em almoxarifados reais. |
| HIP-03 | Integrações automatizadas elevarão a consistência de catálogo, acessos e custos. | Dependências declaradas e conectores faltantes. | Reconciliação de amostras anonimizadas e medição de divergência. |
| HIP-04 | Dashboards apoiarão decisões sem distorcer histórico. | Dashboards e possíveis recálculos reportados. | Casos de teste com transferências, substituições e revisões de custo. |
| HIP-05 | Interfaces existentes podem ser corrigidas sem reescrita de lógica de negócio. | Nível 4 reportado por A-01. | Avaliação de mudanças isoladas, regressão de rotas e contratos. |

### 4.3 Decisões ainda não aprovadas

| ID | Tema | Dilema concreto | Responsáveis sugeridos |
|---|---|---|---|
| DEC-CTX-01 | Caminhos legados de aceite | Preservar somente leitura histórica ou estabelecer exceção formal controlada? | SMS, TI, Produto |
| DEC-CTX-02 | Biometria definitiva | Operação gerenciada centralmente ou por estação? Como comprovar precisão/prova de vida? | TI, Segurança, SMS |
| DEC-CTX-03 | Vale Desconto | A ciência do Vale pode condicionar a conclusão do recebimento, diante da regra “sem bloquear entrega”? | SMS, Gestão, RH/Jurídico |
| DEC-CTX-04 | Periodicidade histórica | Resultado histórico fica congelado ou é reavaliado após mudança de regra? | SMS, Produto |
| DEC-CTX-05 | Retirada anterior | A referência para prazo é retirada concluída ou qualquer retirada não cancelada? | SMS, Almoxarifado |
| DEC-CTX-06 | Custo histórico | Como corrigir custo recebido do SIGOB sem apagar o histórico da movimentação? | SIGOB, Financeiro, TI |
| DEC-CTX-07 | População histórica | Comparar colaboradores por obra/função atual ou pelo vínculo válido na data? | RH/Apdata, Gestão |
| DEC-CTX-08 | Arquitetura de destino | Manter o Cloud, migrar parcialmente ou construir serviços próprios com preservação de dados e regras? | TI/Arquitetura |
| DEC-CTX-09 | Cadastro/importação | R.E. exclusivamente numérico? Telefone original deve ser preservado? | RH, Produto |
| DEC-CTX-10 | Biometria e LGPD | Base legal, finalidade, retenção, operador, exclusão e resposta a incidentes. | Jurídico, Privacidade, TI |
| DEC-CTX-11 | Responsáveis e metas | Quem homologa e quais indicadores demonstram valor? | Sponsor, SMS, TI |

## 5. Análise preliminar de causa raiz

**Método de organização:** fatores por categoria e cadeia dos cinco porquês. **Limitação:** ainda não houve entrevista de campo, observação do processo ou estudo quantitativo; as causas abaixo são preliminares e não devem ser tratadas como diagnóstico causal comprovado.

### 5.1 Fatores de causa por categoria

| Categoria | Fator ou risco | Sustentação |
|---|---|---|
| Pessoas | Dependência de TST, Almoxarife, SMS e Gestor para registrar etapas corretas. | Q-01 define atores; comportamento real não observado. |
| Processo | Solicitação, entrega, assinatura, revisão de estoque e Vale ocorrem em etapas fragmentadas. | Q-01 declara a fragmentação. |
| Tecnologia | Fontes Apdata/SIGOB sem conectores finais no código disponível. | A-01 aponta implementação parcial. |
| Ambiente | Instabilidade de internet e condições variáveis de iluminação/câmera em obra. | Q-01 declara restrições operacionais. |
| Política/Governança | Necessidade de regra uniforme para biometria, histórico, custos e descontos. | Q-01 e divergências de A-01. |
| Experiência | Possíveis erros não diferenciados de listas vazias e jornadas com estados pouco claros. | A-01 relata falhas de feedback. |

### 5.2 Cinco porquês — cadeia preliminar

| Etapa | Pergunta | Resposta preliminar | Limitação da evidência |
|---|---|---|---|
| 1 | Por que consultar histórico e custos de EPIs é difícil? | Porque etapas e dados estão fragmentados. | Relato do idealizador. |
| 2 | Por que a fragmentação afeta a consulta? | Porque solicitação, aceite, fichas e custos não formam necessariamente um registro único acessível. | Hipótese derivada de Q-01. |
| 3 | Por que os dados não estão unificados de modo confiável? | Porque a integração entre sistemas corporativos e operação ainda não está concluída no projeto. | A-01 identifica conectores parciais; não prova causa histórica. |
| 4 | Por que a integração ainda não assegura histórico confiável? | Porque contratos, sincronização, versionamento e validação operacional dependem de decisões. | Síntese de pendências Q-01/A-01. |
| 5 | Por que decisões permanecem abertas? | Porque foi criado um sistema inicialmente, mas falta concluir a validação integrada de negócio, dados e operação. | Inferência, a validar com patrocinador/equipe. |

**Causa raiz preliminar, não validada:** ausência de um fluxo corporativo integrado e governado, com referências únicas, integração confiável e regras históricas estáveis. A criação da interface e do backend gerenciado reduz parte do problema técnico, mas não demonstra a resolução operacional completa.

## 6. Matriz de impacto e priorização

| ID | Contexto/achado | Área impactada | Consequência se não tratado | Prioridade sugerida |
|---|---|---|---|---|
| IMP-01 | Caminhos legados permitem mecanismos de aceite divergentes. | Segurança, operação e auditoria | Possível violação da regra biométrica. | **Crítica** |
| IMP-02 | Motor biométrico definitivo ainda não homologado. | Entrega e experiência | Entrega digital pode falhar em condição real. | **Alta** |
| IMP-03 | Apdata/SIGOB com conectores incompletos. | Dados, acesso e financeiro | Informações desatualizadas e conciliação incompleta. | **Alta** |
| IMP-04 | Classificações e custos históricos podem mudar. | Auditoria e gestão | Indicadores e evidências deixam de representar o contexto da época. | **Alta** |
| IMP-05 | Falta de testes de autorização e transações críticas. | Qualidade e segurança | Regressões e falhas de permissão sem detecção precoce. | **Alta** |
| IMP-06 | Erros podem aparecer como listas vazias e consultas limitadas. | UX e operação | Decisão com dados incompletos. | **Alta** |
| IMP-07 | Responsividade das telas autenticadas não verificada. | Frontend e adoção | Fricção de uso em campo/dispositivos menores. | **Média** |
| IMP-08 | Papel dos aprovadores, metas e cronograma não identificados. | Governança | Atrasos e decisões implícitas. | **Média** |
| IMP-09 | Mudanças de arquivos durante auditoria somente leitura. | Integridade de baseline | Diferença entre estado originalmente auditado e estado atual. | **Média** |

### 6.1 Matriz Fato → Evidência → Impacto → Encaminhamento

| Fato ou sinal | Evidência e confiança | Impacto principal | Destino documental |
|---|---|---|---|
| Operação manual/fragmentada de EPIs | Q-01 — alta como declaração | Valor e escopo | Brief e Discovery |
| Quatro perfis com permissões distintas | Q-01 — alta como declaração | Controle de acesso | Requisitos e Especificação Funcional |
| Base técnica e SQL existente | A-01 — média/alta como relato | Preservação de regras | Arquitetura e Planejamento da Exportação |
| Aceite biométrico atual × legado | Q-01 + A-01 — média | Conformidade de fluxos | Requisitos, Segurança e Qualidade |
| Apdata/SIGOB incompletos | Q-01 + A-01 — média | Dados, integração e custos | Discovery de Integrações |
| Periodicidade/custo histórico mutáveis | A-01 — média | Integridade e auditoria | Requisitos e Governança de Dados |
| UX de erro/listagem incompleta | A-01 — média | Clareza e confiabilidade da interface | Design System e Frontend |
| Exportação posterior às correções visuais | E-01 — alta | Sequência de entrega | Planejamento, Frontend e Repositório |

## 7. Handoff e dependências entre as próximas etapas

| Artefato de destino | Insumos deste documento | Validação requerida |
|---|---|---|
| **Brief Mestre** | Problema, propósito, públicos, impacto, escopo e entregáveis candidatos. | Sponsor/Produto aprova visão e prioridades. |
| **Discovery Técnica e Estratégica** | HIP-01 a HIP-05, conflitos de regra, dependências corporativas e riscos. | SMS, TI, RH/Apdata, SIGOB e gestores fornecem evidências. |
| **Requisitos do Sistema** | Regras de negócio declaradas, perfis e lacunas rastreáveis. | Critérios de aceite e decisão de priorização. |
| **Especificação Funcional** | Jornadas e exceções de solicitação, atendimento, biometria, contingência, Vale e documentos. | Fluxos aprovados, inclusive casos de falha. |
| **Design System** | Estados, feedback, leitura, responsividade, tokens e consistência visual. | Validação de UX sem mudança indevida das regras. |
| **Frontend** | Rotas existentes, permissões visuais, erros, listas, formulários e responsividade. | Ajustes no Lovable sob escopo controlado. |
| **Arquitetura / Backend / Dados** | Inventário existente, caminhos legados, RLS, RPCs, Storage e preservação histórica. | Definição técnica posterior com plano de migração/testes. |
| **Integrações corporativas** | Dependências Apdata, SIGOB, biometria e e-mail. | Contratos, segurança, falha, idempotência e conciliação. |
| **Segurança e Governança** | Dados biométricos sensíveis, exceções por obra e histórico. | Avaliação jurídica e controles técnicos. |

**Sequência de execução confirmada:** fechar os documentos de definição inicial e de frontend, corrigir seletivamente a interface dentro do Lovable, validar comportamento, exportar para o repositório da MCM e então decidir/implementar evolução técnica. A sequência não autoriza alteração do backend, migrations ou integrações durante ajustes visuais sem aprovação explícita.

## 8. Critérios de aceite deste documento

| Critério | Estado nesta versão |
|---|---|
| Fato gerador e objetivos de negócio documentados | Atendido como declaração de Q-01 |
| Públicos, jornadas e dores identificados | Atendido; validação com usuários pendente |
| Evidências e inferências separadas | Atendido |
| Estado atual de aplicação existente incorporado | Atendido como relato A-01; verificação independente pendente |
| Hipóteses e causa raiz não comprovada marcadas como tal | Atendido |
| Riscos e priorização registrados | Atendido como recomendação, sem aprovação |
| Decisões pendentes com responsáveis sugeridos | Atendido; nomes/aprovações pendentes |
| Encaminhamentos para produto, UX e tecnologia claros | Atendido |
| Metas, volumes e donos formalmente aprovados | **Pendente** |
| Aceite do idealizador/SMS/TI | **Pendente** |

**Avaliação de maturidade contextual:** **Nível 4 provisório — oportunidade estruturada e priorizável, ainda sem todas as aprovações/evidências para Nível 5**. O número é uma avaliação documental, não o nível de maturidade tecnológica relatado na auditoria.

## 9. Plano de coleta e validação — sem executar alterações

As verificações a seguir são **ações recomendadas**, não operações executadas:

1. Confirmar com o idealizador o problema central, as quatro jornadas e o valor esperado.
2. Validar com SMS/Almoxarifado as exceções: biometria, contingência, periodicidade, disponibilidade e bloqueios.
3. Validar com Gestão/RH/Jurídico o fluxo de Vale Desconto e a separação entre entrega, ciência e decisão.
4. Confirmar com Apdata/SIGOB contratos e responsáveis por sincronização de dados.
5. Confirmar responsável e política de biometria e proteção de dados.
6. Registrar quem aprova decisões de produto e quem verifica o sistema tecnicamente.
7. Antes de exportar, obter um inventário do estado atual e das mudanças geradas durante a auditoria; depois conferir código/Cloud independentemente.

### 9.1 Roteiro de investigação para próximas etapas

**Problema e resultado:** “Onde o processo atual mais consome tempo ou produz divergências? Quais indicadores já são medidos?”  
**Solicitações/entregas:** “Quais eventos são irreversíveis? Como tratar item indisponível, devolução, perda e contingência?”  
**Biometria:** “Qual fornecedor será aprovado? Quem gerencia a referência facial? O que acontece em rejeição, indisponibilidade ou falha de prova de vida?”  
**Integrações:** “Quais campos oficiais vêm de Apdata e SIGOB? Quem reconcilia divergências e aprova correções históricas?”  
**Governança:** “Quem autoriza a primeira publicação e quais requisitos são bloqueadores?”

As perguntas acima não substituem a coleta de evidências e serão aprofundadas no brief, discovery e requisitos.

## 10. Boas práticas e limites aplicados

- Não transformar comportamentos presentes no Lovable em requisitos aprovados automaticamente.
- Não supor que a ausência de um diretório de backend significa ausência de backend.
- Não modificar dados, RLS, funções ou migrations para resolver um problema apenas visual.
- Não adotar decisões de stack apenas por preferência, sem avaliar a base existente.
- Não registrar na documentação nomes, credenciais ou imagens biométricas de pessoas.
- Não declarar segurança/LGPD “conforme” sem revisão e evidências.
- Registrar alterações entre auditoria, correções no Lovable, exportação e homologação.
- Manter mensagens, estados e permissões alinhados às regras de servidor.
- Preferir critérios de aceite verificáveis e decisões explícitas a estimativas não fundamentadas.

## 11. Organização documental proposta

```text
docs/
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
├── diagnosticos/
│   └── estado-atual.md
└── decisions/
    └── decision-log.md
```

Nomes são **sugestões neutras para artefatos do projeto** e ainda não representam arquivos criados no repositório.

## 12. Checklist de revisão

- [x] A aplicação existente foi considerada fonte de evidência, não ponto zero fictício.
- [x] Problema, contexto estratégico, técnico e experiencial foram separados.
- [x] Públicos e jornadas foram identificados.
- [x] Declarações do idealizador foram distintas de auditoria e inferência.
- [x] Fatores causais e cinco porquês foram registrados como preliminares.
- [x] Riscos, impactos e encaminhamentos foram definidos.
- [x] Dependências críticas de Apdata, SIGOB, biometria e e-mail foram registradas.
- [x] Limites da fase de Lovable e exportação foram preservados.
- [ ] Validar com representantes de TST, Almoxarifado, SMS e Gestão.
- [ ] Confirmar sponsor, proprietário de produto, revisores e aprovadores.
- [ ] Confirmar volumes, indicadores, metas e cronograma.
- [ ] Resolver ou agendar decisões críticas de aceite, biometria, Vale, histórico e integrações.
- [ ] Confirmar, quando possível, o inventário técnico por inspeção independente.

## 13. Conclusão e próximos passos

**Conclusão contextual:** o projeto responde a uma necessidade operacional declarada de rastreabilidade, padronização e governança da gestão de EPIs da MCM. A aplicação existente oferece uma base técnica relevante, porém o relato de implementação parcial não equivale a operação integrada ou homologada.

**Recomendação:** seguir para consolidação do brief e discovery, sem iniciar reconstrução de backend ou migração de dados. A prioridade da etapa atual é fechar regras, restrições e expectativas de experiência, depois aplicar no Lovable apenas ajustes de frontend/design previstos e aprovados.

**Condições para aprovação desta versão:** responsável funcional confirma o problema e os públicos; SMS e TI avaliam os conflitos críticos; a equipe registra decisões e identifica responsáveis por integrações e segurança.

**Próximo artefato:** Brief Mestre, preservando todas as marcações de pendência e a distinção entre declaração, auditoria, inferência e recomendação.

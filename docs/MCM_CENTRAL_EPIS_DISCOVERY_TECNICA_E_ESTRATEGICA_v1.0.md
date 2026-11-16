# CENTRAL DE EPIs MCM — DISCOVERY TÉCNICA E ESTRATÉGICA

> **Código:** MCM-DISC-001  
> **Versão:** 1.0  
> **Data de referência:** 12/11/2026  
> **Status:** EM REVISÃO — descoberta documental; validações de campo e homologação pendentes  
> **Organização:** MCM  
> **Produto:** Central de EPIs MCM  
> **Cenário:** aplicação existente no Lovable com serviços gerenciados de autenticação, dados, armazenamento e funções  
> **Decisão de sequência já tomada:** concluir definições de produto e interface, corrigir frontend/design no Lovable, validar, e somente depois exportar para o repositório remoto da MCM  
> **Responsáveis e aprovadores nominais:** NÃO IDENTIFICADOS

## Sumário

0. [Metadados, fontes e rigor das evidências](#0-metadados-fontes-e-rigor-das-evidências)
1. [Objeto da investigação e cenário existente](#1-objeto-da-investigação-e-cenário-existente)
2. [Entradas e informações ausentes](#2-entradas-e-informações-ausentes)
3. [Síntese executiva estruturada](#3-síntese-executiva-estruturada)
4. [Problema, valor e contexto de uso](#4-problema-valor-e-contexto-de-uso)
5. [Hipóteses e plano de validação](#5-hipóteses-e-plano-de-validação)
6. [Personas, jornadas e contexto operacional](#6-personas-jornadas-e-contexto-operacional)
7. [Alternativas e direção de solução](#7-alternativas-e-direção-de-solução)
8. [Discovery de experiência, interface e frontend](#8-discovery-de-experiência-interface-e-frontend)
9. [Discovery técnico de domínio, dados e serviços](#9-discovery-técnico-de-domínio-dados-e-serviços)
10. [Infraestrutura, exportação e continuidade](#10-infraestrutura-exportação-e-continuidade)
11. [Integrações corporativas e serviços externos](#11-integrações-corporativas-e-serviços-externos)
12. [Distribuição, movimento de interface e IA](#12-distribuição-movimento-de-interface-e-ia)
13. [Plano de validação e critérios de evidência](#13-plano-de-validação-e-critérios-de-evidência)
14. [Matriz de hipóteses, evidências e decisões](#14-matriz-de-hipóteses-evidências-e-decisões)
15. [Riscos, impactos e mitigações](#15-riscos-impactos-e-mitigações)
16. [Registro de decisões e dependências](#16-registro-de-decisões-e-dependências)
17. [Higienização da aplicação criada no Lovable](#17-higienização-da-aplicação-criada-no-lovable)
18. [Escopo de correções permitidas no Lovable](#18-escopo-de-correções-permitidas-no-lovable)
19. [Handoffs para produto, interface e engenharia](#19-handoffs-para-produto-interface-e-engenharia)
20. [Maturidade, critérios de aceite e recomendação](#20-maturidade-critérios-de-aceite-e-recomendação)
21. [Evidências, próximos passos e conclusão](#21-evidências-próximos-passos-e-conclusão)

---

## 0. Metadados, fontes e rigor das evidências

### 0.1 Finalidade e limites

Este documento investiga **se a solução proposta agrega valor, se a aplicação existente corresponde ao processo de negócio, se pode ser operada com segurança e quais incertezas precisam ser reduzidas antes do desenvolvimento adicional**. Não é um plano fechado de arquitetura, um requisito aprovado, uma especificação detalhada de tela ou uma autorização de mudança.

O conteúdo é uma **descoberta documental fundamentada**. Não foram conduzidos, nesta elaboração, entrevistas adicionais, testes de usabilidade, inspeção independente do código, chamadas reais a Apdata/SIGOB, capturas biométricas, testes de autenticação por perfil, importação de pessoas, entrega de materiais, migrações ou transações de produção.

### 0.2 Fontes utilizadas

| Código | Fonte | Autoridade sobre | Limitação |
|---|---|---|---|
| **Q-01** | Questionário preenchido pelo idealizador | Dores, objetivos, perfis, restrições, regras e expectativas declaradas | Não comprova implementação nem validação com todos os atores |
| **A-01** | Auditoria técnica emitida pelo Lovable em 12/11/2026 | Inventário técnico relatado com arquivos e definições de banco | Não é verificação independente nem homologação ponta a ponta |
| **D-01** | Diagnóstico técnico do estado atual, v1.0 | Consolidação e lacunas de Q-01 versus A-01 | Documento em revisão, derivado majoritariamente de A-01 |
| **C-01** | Fato e Contexto, v1.0 | Fato gerador, impactos, fatores causais provisórios | Minuta ainda não aprovada pelas áreas |
| **B-01** | Brief Mestre, v1.0 | Visão, valor, recorte de entrega e direção de execução | Minuta com decisões abertas |
| **E-01** | Orientação de execução nesta conversa | Ordem: definições → Lovable → validação → exportação MCM → evolução técnica | Não decide migração de backend ou fornecedor |

Os documentos **C-01 e B-01** são insumos ainda em revisão. Seu uso não implica aprovação automática de seus itens.

### 0.3 Vocabulário de evidência

| Marcador | Significado prático |
|---|---|
| **DECLARADO** | Informação expressa pelo idealizador; fonte de intenção funcional |
| **RELATADO_EM_AUDITORIA** | Resultado descrito pelo Lovable com referência de código/metadados |
| **OBSERVADO_NESTA_ANALISE** | Conclusão diretamente verificável nos documentos recebidos |
| **INFERIDO** | Interpretação plausível, sem validação suficiente |
| **HIPOTESE** | Proposição que requer prova, medição ou teste |
| **PARCIAL** | Existe alguma sustentação, mas falta comprovação de ponta a ponta |
| **PENDENTE** | Resultado de validação não coletado |
| **REQUER_DECISAO** | Opção de produto, técnica ou política não aprovada |
| **NAO_IDENTIFICADO** | Fonte disponível não permite afirmar presença ou ausência |
| **DECIDIDO** | Direção explicitamente escolhida pelo responsável na conversa |

**Regra de rigor:** o termo “implementado” no relatório A-01 significa que há estrutura ou código apontado, **não que a funcionalidade foi homologada**. Um teste de compilação aprovado não confirma correção funcional, segurança, integração ou confiabilidade.

### 0.4 Dados administrativos

```yaml
identificacao:
  codigo: MCM-DISC-001
  nome: Central de EPIs MCM - Discovery Tecnica e Estrategica
  versao: '1.0'
  status: em_revisao
  data: '2026-11-12'
  responsavel: a_definir
  revisores: [produto_a_definir, sms_a_definir, tst_a_definir, almoxarifado_a_definir, ti_a_definir, gestao_a_definir]
  origem: projeto_existente_no_lovable
  avaliacao_documental: true
  verificacao_independente_do_codigo: false
  testes_ponta_a_ponta_executados: false
  estrategia_confirmada: corrigir_interface_no_lovable_antes_da_exportacao
  maturidade_documental_provisoria: 3
  decision_log: docs/decisions/decision-log.md
```

---

## 1. Objeto da investigação e cenário existente

A Central tem como propósito declarado integrar a **solicitação de EPIs pelo TST**, o **atendimento e entrega pelo Almoxarife**, o **aceite do colaborador**, a **gestão e auditoria pelo SMS** e a **visão financeira/decisão de Vales Desconto pelo Gestor de Obra**. O colaborador recebedor não necessita de login operacional. Os contatos administrativos recebem documentos pertinentes sem acesso obrigatório ao sistema (Q-01).

A-01 relata uma aplicação existente com:

| Dimensão | Inventário reportado | Limite da constatação |
|---|---|---|
| Interface | 13 telas de conteúdo e componentes de navegação | Apenas acesso público observado visualmente em execução |
| Dados | 32 tabelas de aplicação com RLS habilitada | Políticas não submetidas a testes negativos de autorização |
| Evolução SQL | 31 arquivos de migration | Cadeia de reprodução limpa não executada |
| Armazenamento | Quatro buckets privados | Revisão abrangente de acesso/retenção não efetuada |
| Backend | Funções SQL/RPC, triggers e duas Edge Functions em código | Implantação atual das funções e fluxos reais não verificada |
| Autenticação | Provedor real com sessão e perfis | Configuração hospedada e bootstrap inicial pendentes |
| Biometria | Consumidor de serviço local e mecanismo de envelope/validação | Motor externo e antifraude não homologados |
| Integrações empresariais | Receptores/espelhos Apdata e SIGOB | Conectores e conciliação reais incompletos |
| Testes | Nenhuma suíte automatizada identificada | Ausência no inventário do código examinado, não prova universal |

**Resultado do enquadramento:** a investigação é sobre a **evolução e a aderência de uma aplicação parcialmente integrada**, e não a criação de software do zero. O desenho de destino deve preservar o valor e as regras atuais, uma vez verificados.

---

## 2. Entradas e informações ausentes

### 2.1 Entradas existentes e suficientes para descoberta documental

- Contexto e necessidades em Q-01, incluindo regras essenciais e matriz de permissões.
- Diagnóstico técnico A-01 com referências de arquivos, rotas, banco e achados A01–A20.
- Diagnóstico consolidado D-01 com riscos e estado reportado.
- Contexto C-01 e direcionamento estratégico B-01, ambos em revisão.
- Sequência de execução E-01, explicitamente decidida.

### 2.2 Dados que ainda precisam ser coletados

| Ausência | Impacto | Responsável pela obtenção sugerido |
|---|---|---|
| Sponsor, responsável de produto, revisores e autoridade de aprovação | Não há aceite formal atribuível | Gestão MCM/SMS/TI |
| Volumes de obras, funcionários, pedidos, retiradas e arquivos | Não é possível dimensionar capacidade ou metas | SMS/Almoxarifado/TI |
| Amostra de processos físicos e tempos operacionais | Benefício e redução de retrabalho não medidos | TST/Almoxarifado/SMS |
| Contratos e mecanismos oficiais de Apdata e SIGOB | Viabilidade de sincronização não comprovada | TI corporativa/RH/SIGOB |
| Identificação do fornecedor biométrico, condições de licença e código do serviço local | Precisão, disponibilidade e tratamento de dados desconhecidos | TI/Segurança/Fornecedor |
| Condições de rede, câmeras e estações por obra | Viabilidade e contingência não mensuradas | Infraestrutura/Almoxarifado |
| Política jurídica e de privacidade para biometria, arquivos e descontos | Risco de implantação indevida | Jurídico/Privacidade/RH |
| Diferenças entre regras solicitadas e regras executadas por versão | Possível violação de regras críticas | Produto/TI/SMS |
| Configurações do ambiente Cloud e plano de exportação/restauração | Risco de perda de funcionalidade/dados | TI/Arquitetura |
| Testes reais por perfil e fluxo, inclusive sem permissão | Segurança/funcionamento não demonstrados | QA/TI |
| Baselines de custo, tempo de atendimento, divergências e entregas | Metas numéricas não podem ser fixadas | Gestão/SMS/Financeiro |

---

## 3. Síntese executiva estruturada

### 3.1 Resumo da descoberta

**Problema de negócio — DECLARADO:** o fluxo de EPIs depende de documentos e tarefas manuais e de dados fragmentados, dificultando rastreabilidade, reposições, auditoria e gestão de custos.

**Hipótese de valor — PARCIAL:** centralizar o processo em uma aplicação única pode reduzir retrabalho, melhorar a qualidade das evidências e permitir gestão por obra. A relevância foi expressa pelo idealizador; resultados mensuráveis e adoção por usuários ainda não foram medidos.

**Solução candidata — PARCIAL:** aproveitar a aplicação criada no Lovable e conduzir sua evolução incremental. Há frontend, SQL, autenticação, documentos e regras existentes segundo A-01; isso sustenta preservar a base **até avaliação independente**, mas não prova que todas as escolhas sejam adequadas para produção.

**Restrições inegociáveis declaradas:** custos invisíveis para TST/Almoxarife; acesso por obra; um aceite por retirada; validação biométrica vinculada, aprovada e não reutilizável; contingência física assinada; vedação de conclusão digital offline; preservação histórica; decisões de Vale sem impedir entrega do EPI.

**Viabilidade técnica:** **PARCIAL** para operação corporativa, pois Apdata/SIGOB, biometria produtiva, LGPD, e-mail e testes permanecem sem comprovação ponta a ponta.

**Viabilidade da fase visual:** **FAVORÁVEL COM RESTRIÇÕES** para correções controladas de frontend/design que não alterem regras server-side, permissões, dados nem fluxos transacionais. Requer validação de regressão após cada lote.

**Decisão recomendada do discovery:** **AJUSTAR E SEGUIR COM CONDIÇÕES**, isto é, prosseguir com especificação funcional e design/interface enquanto decisões críticas permanecem formalmente bloqueadas para implementação de domínio/produção. Esta é uma **recomendação documental, ainda não uma aprovação da MCM**.

### 3.2 Visão estruturada

```yaml
sintese_descoberta:
  projeto: Central de EPIs MCM
  fase_atual: definicao_funcional_e_visual_pre_exportacao
  fonte_principal_de_negocio: Q-01
  fonte_principal_de_estado_atual: A-01
  problema: controle_de_epis_fragmentado_e_dependente_de_processos_manuais
  audiencia_principal: [tst, almoxarife, sms, gestor_de_obra]
  participantes_sem_login: [colaborador_recebedor, administrativo_destinatario]
  proposta_de_valor: rastreabilidade_e_gestao_integrada_de_epis_por_obra
  abordagem_recomendada: evolucao_incremental_da_base_existente
  abordagem_confirmada_para_a_proxima_fase: ajustes_visuais_no_lovable_antes_do_github
  hipoteses_validadas_documentalmente:
    - existe_problema_de_negocio_relato_do_idealizador
    - existe_aplicacao_com_codigo_e_persistencia_reportados
  hipoteses_parciais:
    - solucao_atual_aproxima_fluxos_pretendidos
    - controles_de_acesso_e_evidencia_possuem_mecanismos_no_banco
    - interface_pode_ser_refinada_sem_reescrita_total
  hipoteses_pendentes:
    - valor_e_metas_mensuradas_com_usuarios
    - adequacao_biometrica_real
    - integracoes_corporativas_fim_a_fim
    - preservacao_temporal_de_periodicidades_e_custos
    - seguranca_por_perfil_e_obra
    - recuperacao_backup_e_exportacao_completa
  requisitos_criticos_a_detalhar:
    - biometria_exclusiva_para_entrega_digital
    - unicidade_de_retirada_e_aceite
    - controle_e_seguro_de_acessos_por_obra
    - custos_restritos_ao_sms_e_gestor_autorizado
    - contingencia_fisica_com_evidencia
    - preservacao_do_historico_de_entregas_e_custos
    - gestao_de_vales_sem_impedir_entrega
  decisoes_bloqueadoras:
    - tratamento_de_aceites_legados
    - fornecedor_e_governanca_da_biometria
    - ciencia_do_vale_versus_conclusao_da_entrega
    - periodicidade_e_custo_historicos
    - semantica_de_retirada_anterior
    - arquitetura_de_destino_dos_servicos_gerenciados
  riscos_principais:
    - divergencia_entre_regras_de_negocio_e_rotas_legadas
    - validacao_biometrica_nao_homologada
    - dados_corporativos_incompletos
    - historico_financeiro_e_temporal_mutavel
    - consultas_parciais_e_erros_ocultados
    - ausencia_de_qualidade_e_seguranca_demonstradas
  maturidade_documental: nivel_3_provisorio
  recomendacao: ajustar_e_seguir_com_condicoes
  aprovacao_formal: pendente
  proximo_destino: [requisitos, especificacao_funcional, design_system, frontend]
  destino_tecnico_posterior: [arquitetura, backend, apis, banco, integracoes, seguranca, testes, infraestrutura]
```

### 3.3 Recorte de entrega e limites

Não confundir **MVP de operação** com **a fase atual de ajustes de interface**. O conjunto Must/Should do brief descreve uma proposta de sequência de validação, não autorização para operar biometria experimental em campo.

| Recorte | Inclui | Não autoriza |
|---|---|---|
| Definição atual | Discovery, requisitos, fluxos, padrões visuais, especificação frontend | Alterar backend, dados ou regras produtivas |
| Correções no Lovable | Erros de interface, estados, responsividade, componentes e navegação previstos/aprovados | Desabilitar RLS, alterar migrations, liberar caminhos legados, integrar serviços com dados reais |
| Exportação | Transferência íntegra do código, documentação de dependências e baseline para GitHub MCM | Supor que Cloud, Auth, Storage e dados foram migrados automaticamente |
| Etapa técnica posterior | Verificação independente, arquitetura e integrações | Reescrever banco/regra sem preservar comportamento e histórico |
| Homologação | Testes por perfil, integração, biometria, segurança e restauração | Operar apenas com build verde ou demonstração visual |

---

## 4. Problema, valor e contexto de uso

### 4.1 Descrição do problema sem presumir a solução

**Q-01 declara** dificuldade para controlar de ponta a ponta solicitação, entrega, confirmação, documentação, periodicidade, transferência por obra e despesas de EPIs. Os documentos em papel e sistemas distintos tornam buscas e verificações mais difíceis.

| Dimensão | Consequência relatada ou inferida | Estado |
|---|---|---|
| Negócio | Dificuldade de acompanhar custos e perdas entre obras | DECLARADO |
| Operação | Etapas desconectadas entre TST, Almoxarifado, recebimento e regularização | DECLARADO |
| Evidência | Fichas físicas e dificuldade de consolidar histórico | DECLARADO |
| Gestão | Falta de comparabilidade confiável por obra, EPI e função | DECLARADO |
| Segurança | Dados pessoais e biometria exigem governança específica | DECLARADO como risco |
| Experiência | Estados de erro e dados limitados podem induzir decisões equivocadas | RELATADO_EM_AUDITORIA |

**Frequência, gravidade medida e custo atual:** **NAO_IDENTIFICADO**. Não presumir que ocorrem diariamente nem atribuir valores ou percentuais sem medição.

### 4.2 Resultados esperados e forma de comprovação

| Benefício pretendido | Indicador candidato | Fonte futura | Linha de base |
|---|---|---|---|
| Rastreabilidade de retirada | Percentual de retiradas concluídas com evidência válida e vinculada | Retiradas, aceites, contingências e documentos | Não identificada |
| Eficiência de atendimento | Tempo entre solicitação, início de atendimento e conclusão | Eventos transacionais | Não identificada |
| Menos retrabalho | Proporção de devoluções para correção e taxa de reabertura | Eventos da solicitação | Não identificada |
| Gestão de reposição | Proporção de trocas antecipadas sob regra vigente na data | Histórico versionado de periodicidade | Regra histórica ainda pendente |
| Integridade de custos | Diferença entre custo consolidado e fonte SIGOB por movimentação | Conciliação corporativa | Não identificada |
| Acesso correto | Divergências entre vínculo no Apdata e acesso na Central | Sincronização de Folhas e permissões | Não identificada |
| Efetividade de comunicação | Vales com decisão e evidência de encaminhamento/entrega | Eventos do provedor de e-mail | Não identificada |
| Usabilidade | Taxa de sucesso e erros recuperados por jornada/dispositivo | Teste com TST/Almoxarife/SMS/Gestor | Não identificada |

Metas numéricas dependem de patrocínio, volume real e observação de campo; não foram inventadas nesta versão.

---

## 5. Hipóteses e plano de validação

Cada hipótese abaixo tem identificador estável, tipo, fundamento, método e resultado **provisório documental**. `PARCIAL` não significa homologação. Nenhuma entrevista, prova biométrica ou ensaio de carga foi executado nesta elaboração.

### 5.1 Hipóteses de valor

| ID | Hipótese | Fundamento | Como validar | Resultado atual |
|---|---|---|---|---|
| **H-VAL-01** | Um fluxo integrado reduzirá retrabalho e dificuldade de consulta. | Q-01 relata processos fragmentados. | Medir tempos/etapas e entrevistar TST, Almoxarife e SMS antes/depois de piloto. | PENDENTE de medição |
| **H-VAL-02** | Evidência vinculada a cada retirada melhora auditabilidade. | Q-01 exige histórico; A-01 relata estruturas de integridade. | Auditoria de casos reais autorizados, integridade e rastreabilidade. | PARCIAL — mecanismos reportados |
| **H-VAL-03** | Dados de custos comparáveis apoiarão decisões dos Gestores. | Q-01 demanda dashboards e Vales. | Validar decisões gerenciais e comparar painéis com SIGOB. | PENDENTE |
| **H-VAL-04** | A atualização de acessos pela Folha reduz erros em transferências. | Q-01 descreve o problema. | Testar transferência, exceção manual e revogação automática com Apdata. | PENDENTE |
| **H-VAL-05** | Contingência física preserva continuidade sem criar aceite digital inseguro. | Q-01 prevê fichas físicas e veda biometria offline. | Simular queda de rede e regularização com anexo válido. | PENDENTE de execução |

### 5.2 Hipóteses de solução

| ID | Hipótese | Fundamento | Método de validação | Resultado atual |
|---|---|---|---|---|
| **H-SOL-01** | Evoluir a aplicação existente é preferível a reescrever tudo. | A-01 relata código real, 32 tabelas e regras transacionais. | Inventário/exportação, testes de preservação e comparação de alternativas. | PARCIAL — forte sinal documental |
| **H-SOL-02** | A jornada multi-item gera uma retirada/aceite únicos. | Q-01 exige; A-01 aponta índices e RPCs. | Testes de concorrência, reenvio e múltiplos itens. | PARCIAL — restrições reportadas |
| **H-SOL-03** | A contingência offline atual atende ao processo com segurança. | Q-01 define regra; A-01 relata caminho antigo de sincronização. | Testar perda/retorno de rede e confirmar que nenhum aceite digital é criado. | **PARCIAL COM CONFLITO** |
| **H-SOL-04** | Vale Desconto pode ser decidido sem afetar entrega. | Q-01 exige; A-01 relata ciência condicionando conclusão. | Simular perda, ciência, entrega, custo, decisão e falhas. | **PARCIAL COM CONFLITO** |
| **H-SOL-05** | A ficha consolidada e verificação documental são suficientes para auditoria. | Q-01 demanda; A-01 relata emissão/QR e verificação pública. | Verificar integridade, versão, acesso, impressão e arquivo multipágina. | PARCIAL — funcionalidade não homologada |

### 5.3 Hipóteses técnicas

| ID | Hipótese | Fundamento | Método de validação | Resultado atual |
|---|---|---|---|---|
| **H-TEC-01** | RLS e RPCs impedem leitura de custos por TST/Almoxarife. | A-01 relata políticas específicas. | Testes negativos com identidades distintas, RPCs e consultas diretas autorizadas. | PARCIAL — mecanismo, não efetividade |
| **H-TEC-02** | A biometria local atende precisão/prova de vida sob condições reais. | Serviço local externo não auditado, antifraude experimental. | Testes supervisionados em diferentes estações, câmeras, luminosidade e falhas. | **PENDENTE — CRÍTICO** |
| **H-TEC-03** | O histórico de periodicidade permanece estável ao editar regras. | A-01 relata recálculo histórico. | Testes de alteração de severidade/regra após entrega concluída. | **CONTRARIADA PELO RELATO A-01** |
| **H-TEC-04** | Custos históricos e CAs não mudam indevidamente após movimento. | A-01 relata CA copiado, custo sem bloqueio equivalente. | Reprocessamento/ajuste autorizado de custo, comparação com snapshot. | PARCIAL COM RISCO |
| **H-TEC-05** | Integração Apdata atualiza vínculos e preserva exceções. | Receptor/SQL parcial em A-01. | Spike em sandbox corporativo, testes de transferência/reprocessamento. | PARCIAL SEM CONECTOR |
| **H-TEC-06** | Integração SIGOB alimenta catálogo, CA, custo e movimentos. | Espelhos reportados; ingestão ausente. | Testar captura temporal e reconciliação de movimentos em homologação. | PARCIAL SEM CONECTOR |
| **H-TEC-07** | E-mail comprova encaminhamento/entrega do Vale. | Handler reportado; sucesso reflete apenas aceitação da API. | Webhook/status de entrega, bounce, retry e consistência de eventos. | PARCIAL |
| **H-TEC-08** | Listagens cobrem o universo de registros sem distorção. | Limite de 500 e estados vazios relatados. | Teste com >500 registros sintéticos, paginação e falha de rede. | **CONTRARIADA PELO RELATO A-01** |
| **H-TEC-09** | A exportação preservará serviços, SQL, anexos e segurança. | Código/Cloud ainda não exportados. | Plano de inventário, diff, replay, restauração e testes em ambiente segregado. | PENDENTE |
| **H-TEC-10** | Uma edição visual não modifica regras de entrega ou permissões. | Frontend integrado a RPCs e estados. | Revisão por diff, smoke tests por rota/perfil e checagens de RPC intactas. | PENDENTE |

### 5.4 Hipóteses de experiência

| ID | Hipótese | Evidência | Método de validação | Resultado atual |
|---|---|---|---|---|
| **H-EXP-01** | TST compreende status, retorno e correção sem orientação adicional. | Tela existente; jornada não exercitada em teste de usuário. | Testes de tarefas com TST; taxa de conclusão e erros. | PENDENTE |
| **H-EXP-02** | Almoxarife reconhece quando há biometria válida versus contingência. | Textos antigos de assinatura reportados. | Revisão de conteúdo e teste de cenário online/offline. | PARCIAL COM CONFLITO |
| **H-EXP-03** | Estados `loading`, `empty`, `error`, `forbidden` e `offline` são inequívocos. | A-01 relata erros como vazio/não encontrado. | Auditoria de estados e testes de falhas induzidas. | **CONTRARIADA PELO RELATO A-01** |
| **H-EXP-04** | Telas autenticadas são adequadas em dispositivos móveis de campo. | Apenas login foi observado em 390×844. | Teste responsivo de todas as rotas críticas, toque, scroll e teclado. | PENDENTE |
| **H-EXP-05** | Gestor visualiza apenas dados de obras autorizadas, sem confusão de filtros. | A-01 relata checagens por obra, sem teste negativo. | Validar navegação, filtros e payload financeiro em identidades distintas. | PARCIAL |
| **H-EXP-06** | Documentos imprimem corretamente em A4, multipágina. | Estilos relatados; impressão não testada. | Validar Chrome/Edge, quebra de página, QR e dados longos. | PENDENTE |

### 5.5 Critérios para reclassificar hipóteses

- **Validada:** há evidência de execução observável e critério objetivo satisfeito, não apenas opinião ou presença de código.
- **Refutada:** teste reproduzível contradiz a hipótese.
- **Parcial:** artefato ou mecanismo existe, mas não cobre todas as condições ou dependências.
- **Pendente:** validação ainda não executada ou evidência insuficiente.
- **Requer decisão:** resultado depende de escolha de negócio, jurídica ou técnica formal.

**Nenhuma hipótese de biometria, LGPD, integração corporativa ou prontidão produtiva deve receber “validada” com base exclusiva na compilação ou no relatório de auditoria.**

---

## 6. Personas, jornadas e contexto operacional

### 6.1 Perfis e responsabilidades

| Perfil/participante | Objetivo e atividades declaradas | Local/contexto provável | Acesso esperado | Nível de proficiência digital |
|---|---|---|---|---|
| **TST** | Criar pedidos, acompanhar status, corrigir retornos e observar periodicidade | Obra, escritório e eventualmente campo | Operações das obras autorizadas, sem custos | NÃO IDENTIFICADO |
| **Almoxarife** | Conferir, atender, registrar estoque, cadastrar/verificar biometria e concluir retirada | Almoxarifado e estação com câmera | Entrega e consulta operacional por obra, sem custos | NÃO IDENTIFICADO |
| **SMS** | Administrar regras, pessoas, acessos, evidências e indicadores; auditar | Área corporativa e obras | Administração e visão global conforme política aprovada | NÃO IDENTIFICADO |
| **Gestor de Obra** | Consultar indicadores/custos e decidir Vale | Escritório/obra, desktop ou mobile | Somente obras autorizadas; sem operação de entrega | NÃO IDENTIFICADO |
| **Colaborador recebedor** | Receber EPI e confirmar identidade/recebimento | Estação de atendimento | Sem login na Central | NÃO IDENTIFICADO |
| **Administrativo destinatário** | Receber Vale não abonado e encaminhá-lo conforme procedimento corporativo | Área administrativa | Sem login operacional obrigatório | NÃO IDENTIFICADO |

O contexto de dispositivo e maturidade digital são **hipóteses operacionais** até observação. Não declarar que todas as obras usam o mesmo equipamento, rede ou resolução.

### 6.2 Trabalhos a realizar pelos usuários

- **TST:** “Quando um colaborador precisa de EPI, quero solicitar os materiais vinculados à obra e acompanhar o atendimento sem perder a numeração do pedido em caso de correção.”
- **Almoxarife:** “Quando o colaborador comparece, quero conferir itens, verificar sua identidade e registrar uma única entrega, com prova válida e tratamento claro para falta de estoque.”
- **SMS:** “Quando preciso auditar uma entrega, quero recuperar pedido, retirada, aceite, CA, custo permitido, documentos, eventos e alterações sem perder a cronologia.”
- **Gestor:** “Quando avalio o custo de EPIs de uma obra ou um Vale por perda, quero dados confiáveis e restritos às minhas obras, mantendo a entrega operacional independente da decisão financeira.”
- **Colaborador recebedor:** “Quando recebo os itens, quero um procedimento compreensível de identificação e uma alternativa física formal se o processo digital não puder ocorrer.”

Estas formulações são **sínteses do propósito de Q-01**, não entrevistas individuais.

### 6.3 Jornadas críticas para prova de usabilidade

| Jornada | Início | Sucesso esperado | Exceção de maior risco |
|---|---|---|---|
| Solicitação | TST seleciona colaborador, obra e itens | Pedido único com histórico e status coerente | Colaborador/obra sem dado atualizado |
| Devolução ao TST | Almoxarife devolve com motivo | Correção no mesmo pedido com trilha íntegra | Histórico de itens anteriores apagado |
| Falta de estoque | Almoxarife registra indisponibilidade | Pedido preservado e retomável | Status incorreto ou cancelamento automático |
| Entrega biométrica | Almoxarife inicia retirada e verifica pessoa | Uma retirada, uma validação e um aceite válidos | Reuso de prova, bypass legado, fraude/falha de câmera |
| Contingência | Rede/biometria indisponível | Ficha física assinada anexada posteriormente | Criação de aceite digital indevido offline |
| Reposição | Novo pedido para item anteriormente entregue | Antecipação corretamente classificada | Referência a retirada ainda não concluída ou regra retroativa |
| Vale Desconto | Pedido/reposição por perda | Documento, decisão e encaminhamento com trilha | Ciência/decisão impedem entrega; custo diverge |
| Auditoria documental | SMS pesquisa colaborador/retirada | Documento verificável, acesso correto e evidência íntegra | Histórico parcial, anexo inacessível ou impressão quebrada |
| Gestão por obra | Gestor filtra período/obra | Apenas dados autorizados, temporais e confiáveis | Transferência altera comparativo antigo |

### 6.4 Necessidades de acessibilidade e contexto

- Operação por teclado e foco visível para todos os diálogos e formulários; comportamento concreto ainda não avaliado.
- Alvos de toque adequados em mobile; nomes acessíveis para câmera, QR, upload e feedback biométrico.
- Mensagens que não dependam apenas de cor, animação ou ícone.
- Comunicação distinta para **sem registros**, **erro de consulta**, **sem permissão**, **offline** e **processando**.
- Campo/almoxarifado com luz, câmera e internet variáveis; confirmar em teste real.
- Possibilidade de acessibilidade e alternativas de processo para casos em que reconhecimento facial não seja tecnicamente viável, sob política de segurança e governança aprovada; **não autorizar bypass digital**.

---

## 7. Alternativas e direção de solução

### 7.1 Alternativas de produto/arquitetura (não decididas definitivamente)

| Alternativa | Vantagens possíveis | Riscos/limites | Direção desta fase |
|---|---|---|---|
| **A — Evoluir Lovable + serviços atuais** | Reaproveita telas, SQL, auth e objetos já reportados | Dependência de plataforma; serviços empresariais faltantes | **Preferida para corrigir interface**, sem fechar produção |
| **B — Exportar frontend e manter Cloud provisoriamente** | Permite versionamento corporativo sem migração simultânea de dados | Acoplamento a Auth/RPC/Storage gerenciados continua | **Candidata**, requer estudo |
| **C — Exportar e migrar seletivamente serviços** | Pode trazer governança da infraestrutura por etapas | Portar identidade, RLS, funções e storage com risco | **Candidata posterior**, requer arquitetura |
| **D — Reescrever frontend/backend/banco** | Liberdade de reorganização | Perda potencial das regras existentes; alto retrabalho | **Não recomendada como ponto de partida** |
| **E — Operação física como contingência** | Continuidade quando indisponível | Reconciliação e qualidade da ficha | **Obrigatória como capacidade declarada**, procedimento a validar |

O descarte de uma reescrita imediata é **recomendação**, não veto definitivo a mudanças futuras. Requisitos de infraestrutura e governança podem justificar migração parcial ou integral após avaliação técnica.

### 7.2 Recorte de MVP e liberação controlada

**Essencial para piloto operacional autorizado — candidato Must:** login/RBAC por obra; segregação de custos; pedido multi-item e correção; atendimento e retirada única; biometria produtiva sem bypass; contingência física; histórico e CA preservados; dados básicos confiáveis; regras de reposição aprovadas; testes críticos.

**Necessário para a conclusão corporativa, mas escalonável apenas se piloto limitado for formalmente aprovado — candidato Should:** custos/indicadores confiáveis, fluxo completo de Vale, ficha consolidada, conciliação avançada, paginação e recuperação de erros.

**Melhorias posteriores — candidato Could:** painéis adicionais, refinamentos não essenciais e microinterações complementares.

**Não previsto nesta versão — candidato Won't:** SaaS multiempresa, marketing de aquisição, aplicativo nativo, chatbot/agentes e desconto automático em folha sem revisão jurídica.

**Observação de governança:** Q-01 inclui dashboards, Vale, documentos e integrações em seus critérios de conclusão. A priorização acima organiza fases, **não exclui** essas capacidades da entrega corporativa. A definição de piloto precisa de sponsor e critérios próprios.

---

## 8. Discovery de experiência, interface e frontend

### 8.1 Estado visual existente e limites da auditoria

A-01 relata identidade MCM, tokens semânticos, componentes Radix/shadcn, notificações, tabelas, diálogos, estilos A4 e responsividade básica do login. Aponta também:

- `src/styles.css:12–120`: tokens de cor e estilos de interface.
- `src/components/app-layout.tsx`: navegação e menus por perfil.
- `src/components/biometria-piloto.tsx`: mensagens antigas referentes a assinatura.
- `src/routes/_authenticated/documentos.emitidos.$documentoId.tsx`: cores diretas na impressão.
- Fonte Barlow declarada, mas carregamento não identificado.
- Listas com limites de 500 registros e tratamento insuficiente de falhas.
- Visualização em dispositivos móveis **somente da rota pública de acesso** durante a auditoria, não das treze telas.

### 8.2 Princípios de experiência candidatos

1. **Operação prioritária:** otimizar leitura rápida, tomada de decisão e conclusão sem ambiguidade.
2. **Verdade de status:** apresentar separadamente processamento, vazio, erro, sem permissão, offline e confirmação.
3. **Segurança compreensível:** não sugerir ao Almoxarife que uma assinatura antiga substitui biometria exigida.
4. **Privilégio mínimo visível e efetivo:** o frontend não exibe informações proibidas e o servidor deve recusá-las.
5. **Histórico confiável:** não apresentar classificação financeira/temporal mutável como fato inalterável.
6. **Responsividade real:** validar desktop, tablet e mobile nas telas autenticadas relevantes.
7. **Acessibilidade:** foco, contraste, controle por teclado e feedback textual.
8. **Consistência MCM:** preservar identidade e padronizar tokens e componentes, sem reformulação estética arbitrária.
9. **Falhas recuperáveis:** apresentar como reexecutar consulta, reenviar solicitação com segurança e regularizar contingência.

### 8.3 Telas existentes a considerar

| Tela/rota relatada | Usuários esperados | Descoberta prioritária |
|---|---|---|
| `/` | Público | Login, cadastro, mensagens, bootstrap, sessão |
| `/dashboard` | SMS/Gestor | Filtros por obra, estados vazios, dados/custos confiáveis |
| `/solicitacoes` | TST/Almoxarife/SMS | Novo pedido, correção, estoque, paginação, feedback |
| `/retiradas` | Almoxarife/SMS (TST consulta histórico conforme Q-01) | Busca histórica, filtros, permissão e recorte por obra |
| `/retiradas/$retiradaId` | Operacionais/SMS | Biometria, confirmação, exceções e mensagens |
| `/auditoria` | SMS | Busca e filtros sem perda de dados antigos |
| `/auditoria/$aceiteId` | SMS | Dossiê, integridade, invalidação e substituição |
| `/substituicao/$aceiteId` | SMS | Confirmação de ação e evidência |
| `/documentos` | SMS | Emissão, progresso, falha, seleção |
| `/documentos/emitidos/$documentoId` | SMS | PDF/impressão, anexos, QR, A4 |
| `/biometria` | SMS | Estados do serviço e clareza de piloto versus produção |
| `/admin` | SMS | Importação, acessos, obras, períodos, formulários |
| `/verificar-documento/$protocolo` | Público | Exposição mínima de informação e verificação técnica |

**Divergência a investigar:** Q-01 permite **consulta de histórico operacional ao TST**. A-01 descreve a rota `/retiradas` como Almoxarife/SMS. A investigação deve confirmar **por quais telas/consultas o TST efetivamente acessa o histórico autorizado**, sem presumir que a mesma rota precise ser aberta.

### 8.4 Padrões de interface e componentes a aprofundar

| Padrão | Uso principal | Estado/decisão |
|---|---|---|
| Tabelas com paginação, busca e filtros no servidor | Solicitações, retiradas, auditoria, admin | Proposta de correção; evitar limite fixo de 500 |
| Campo de seleção de colaborador/obra | Pedidos, transferências e permissões | Precisar indicadores de vínculo e ausência de dados |
| Editor de itens de EPI | Solicitação multi-item e correção | Validar quantidade, motivo e histórico de alterações |
| Badges/linha do tempo | Estado de pedido, entrega, Vale e auditoria | Linguagem e consistência de cores a validar |
| Modal de biometria | Cadastro/validação e prova de vida | Diferenciar piloto e produção; sem falsa confirmação |
| Banner de modo offline | Formulário de solicitação e preparações | Explicitar o que pode/não pode ser finalizado |
| Upload de ficha assinada | Contingência | Formato, tamanho, integridade, preview, repetição segura |
| Indicadores/gráficos | Dashboard por obra e período | Mostrar origem, recorte, sem dados e erro técnico |
| Documento para impressão | Ficha consolidada e Vale | Estilos A4, paginação, tipografia e layout de evidências |
| Mensagens de confirmação/erro | Todas as mutações | Evitar declarar sucesso sem retorno consistente do servidor |

### 8.5 Estados de interface mínimos

| Estado | Comportamento esperado | Exemplo de mensagem/recuperação candidata |
|---|---|---|
| `loading` | Progresso explícito e bloqueio de ações duplicadas | “Carregando solicitações…” |
| `empty` | Informar ausência real após consulta bem-sucedida | “Nenhuma solicitação para os filtros informados.” |
| `error` | Não representar falha como zero ou vazio | “Não foi possível consultar. Tentar novamente.” |
| `validation_error` | Destacar campo e instruir correção | “Informe um motivo para devolver a solicitação.” |
| `success` | Confirmar somente após resposta persistida | “Solicitação registrada.” |
| `forbidden` | Explicar falta de acesso sem exibir dado proibido | “Você não tem permissão para consultar esta informação.” |
| `offline` | Expor limites e alternativas permitidas | “Sem conexão: a entrega digital não pode ser concluída.” |
| `not_found` | Mostrar apenas quando realmente inexistente/autorizado | “Registro não encontrado.” |
| `biometric_rejected` | Impedir confirmação e indicar próximo procedimento permitido | “Verificação não aprovada. Confira as condições de captura.” |
| `biometric_unavailable` | Separar indisponibilidade técnica de não correspondência | “Serviço biométrico indisponível; siga o procedimento de contingência autorizado.” |
| `partial_sync` | Informar pendências locais sem assegurar conclusão | “Há solicitações locais aguardando sincronização.” |
| `mail_pending` | Distinguir gerado, aceito e entregue | “Documento gerado; encaminhamento ainda em processamento.” |

Mensagens são **candidatas para a especificação funcional**, não textos finais aprovados. Resultados biométricos jamais devem revelar detalhes excessivos de identidade.

### 8.6 Responsividade e acessibilidade a verificar

| Classe de tela | Desktop | Tablet | Mobile | Método de validação |
|---|---|---|---|---|
| Login e recuperação de acesso | Pendente | Pendente | Observação parcial do login | Capturas e teste de teclado |
| Solicitações e itens múltiplos | Pendente | Pendente | Pendente | Formulários longos e toque |
| Retirada/biometria | Pendente | Pendente | Pendente | Câmera, consentimento/transparência e erro |
| Dashboard e filtros financeiros | Pendente | Pendente | Pendente | Gráficos, tabelas e privacidade |
| Auditoria, documentos e administração | Pendente | Pendente | Pendente | Rolagem, acessibilidade e impressão |

Não assumir que, por o login caber em uma tela de 390 px, o restante da aplicação é mobile-ready.

### 8.7 Arquitetura frontend e estado de dados — direção não definitiva

- Preservar TanStack Start/Router/Query enquanto estiver no Lovable; uma substituição de roteador nesta fase seria arriscada e não foi demandada.
- Evitar duplicar filtros, lógica de importação, status e utilitários locais quando refatoração pontual for aprovada.
- Identificar permissões tanto em navegação quanto em ações e estados, sempre reconhecendo autorização real no backend.
- Paginação e filtros devem considerar operações de servidor, contratos de RPC e efeito nos custos/carga.
- Offline: separar **preparo e fila de solicitação** de **confirmação de retirada digital**, que permanece vedada sem verificação online.
- Não tornar mocks ou dados zerados uma falsa comprovação de ausência de custos; diferenciar indisponibilidade, sem dados e zero legítimo.

---

## 9. Discovery técnico de domínio, dados e serviços

### 9.1 Domínios e serviços identificados

| Domínio | Evidência técnica reportada | Questão de viabilidade |
|---|---|---|
| Identidade e acesso | Auth, `profiles`, `usuarios_obras`, funções de permissão | Teste negativo de papel/obra e sincronização de acesso |
| Solicitação | `solicitacoes_epi`, itens, eventos e RPCs | Correção deve preservar histórico de itens/estados |
| Atendimento/retirada | `retiradas`, `retirada_itens`, únicas por solicitação | Garantia transacional sob concorrência/reenvio |
| Biometria | Verificações, cadastros, vínculos e Edge Function | Provedor, liveness, antifraude, validade e não reuso |
| Contingência | Documento e bucket privados, RPC | Integridade do anexo e prova de assinatura |
| Periodicidade | Matriz por EPI/severidade e controle por item | Snapshot por movimento e referência de retirada anterior |
| Custos | `retirada_item_custos`, catálogo/custos SIGOB | Snapshots, retificações, custo de momento e conciliação |
| Vale Desconto | Entidades e função de PDF/e-mail | Não bloquear entrega; ciência e decisão separadas |
| Documentos/auditoria | Aceites, eventos, invalidações, documentos emitidos | Retenção, integridade, permissão e verificação pública |
| Offline | IndexedDB/localStorage e rotinas antigas | Proteção de dados locais e impossibilidade de aceite sem rede |

### 9.2 Regras de domínio com potencial de divergência

| ID | Regra declarada | Estado técnico relatado | Diagnóstico |
|---|---|---|---|
| **R-DOM-01** | Solicitação multi-item → retirada e aceite únicos | Índices `retiradas.solicitacao_id`, `aceites_epi.retirada_id` | Mecanismo PARCIALMENTE confirmado; concorrência não testada |
| **R-DOM-02** | Entrega digital somente com biometria específica aprovada | RPC atual, porém assinatura/offline legado executável | **CONFLITO CRÍTICO** |
| **R-DOM-03** | Offline não conclui entrega nem registra biometria | Guarda de tela atual; sincronização antiga existente | **CONFLITO CRÍTICO** |
| **R-DOM-04** | Devolução mantém número e histórico completo | Mesmo pedido/eventos; itens apagados e recriados | HISTÓRICO PARCIAL de itens |
| **R-DOM-05** | Estoque indisponível não cancela automaticamente | Estado `AGUARDANDO_ESTOQUE` | Mecanismo relatado; saldo SIGOB não integrado |
| **R-DOM-06** | CA e custo correspondem à entrega realizada | CA copiado; custo atualizável e dependente do integrador | PRESERVAÇÃO TEMPORAL em aberto |
| **R-DOM-07** | Periodicidade respeita EPI/severidade | Reclassificação histórica após mudança relatada | **CONFLITO DE HISTÓRICO** |
| **R-DOM-08** | Decisão de Vale não impede entrega | Ciência pode condicionar conclusão | **REQUER_DECISAO FUNCIONAL** |
| **R-DOM-09** | TST/Almoxarife sem dados financeiros | RPC/RLS reportadas | Requer teste da API e das políticas |
| **R-DOM-10** | Gestor limitado a obras autorizadas | Filtros e funções de acesso reportados | Requer teste negativo e recorte temporal |

### 9.3 Relações estruturantes de informação

```text
Identidade / Perfil / Obras autorizadas
  └─ Colaborador e vínculos temporais (origem Apdata)
      └─ Solicitação de EPI
           ├─ Itens solicitados
           ├─ Eventos e versões de correção
           └─ Retirada (única por solicitação conforme regra atual)
                ├─ Itens efetivamente entregues
                ├─ CA e periodicidade vigentes na entrega
                ├─ Custos e versões de correção SIGOB
                ├─ Verificação biométrica e aceite vinculados
                ├─ Contingência física, se aplicável
                ├─ Documentos e evidências
                └─ Vale Desconto e decisão, quando aplicável
```

**Observação:** é uma **visão conceitual derivada de Q-01/A-01**, não schema SQL final; a coexistência de biometria e contingência deve obedecer à regra de exclusividade de comprovação aplicável a cada retirada, definida funcionalmente.

### 9.4 Persistência, integridade e historicidade

Pontos a validar sem alterar modelo nesta etapa:

1. História de **itens de solicitação editados**: preservar versões ou eventos suficientes para reconstituir cada devolução/correção.
2. Momento do **CA e custo**: evidência ligada à entrega realizada, não apenas ao cadastro atual.
3. Correções legítimas: versionamento/estorno/retificação com motivo, responsável, data e vínculo ao registro original.
4. Periodicidade: regra e severidade aplicadas **na data de referência**, separadas da avaliação com regra atual.
5. Transferências: comparativos históricos por função e obra **do período**, se essa for a regra aprovada.
6. Integridade de arquivos: hash calculado/verificado com referência aos bytes reais; A-01 informa hash de contingência recebido do cliente.
7. Regras de imutabilidade/constraints: devem coexistir com mecanismos auditáveis de retificação.
8. Limites de retenção e exclusão de dados sensíveis definidos com a MCM, sem apagar evidências legais indevidamente.

### 9.5 Segurança e autorização

| Área | Sinal atual | Prova necessária |
|---|---|---|
| Autenticação | Login real reportado; bootstrap `assumir_admin_inicial` não localizado no Cloud | Criar usuário autorizado e verificar fluxo seguro, sem autoelevação |
| Perfil ausente | Fallback ALMOXARIFE/ativo no cliente relatado | Confirmar que nenhum recurso de servidor é liberado por fallback |
| Acesso por obra | Funções `tem_acesso_obra`, `pode_solicitar_epi` reportadas | Acesso permitido/negado em diferentes obras e transferências |
| Custos | `pode_consultar_custos`, RLS e RPCs específicas | Não revelar por API, exportação, erro, payload ou cache aos perfis proibidos |
| Aceite | RPC biométrica atual e RPCs antigas executáveis | Garantir inexistência de bypass para novas entregas |
| Anexos | Buckets privados e links temporários | Acesso, expiração, vínculo, tipo/tamanho e retenção |
| Dados em estação | Cache local e motor facial externo | Isolamento por conta/obra, descarte, criptografia e política aplicável |
| Auditoria | Triggers/eventos e selos HMAC/SHA relatados | Persistência, integridade, imutabilidade e revisão de privilégios |
| LGPD | Governança não demonstrada | Mapeamento de base legal, finalidade, operador, retenção, direitos e resposta a incidentes |

**Proibição de inferência:** “32 tabelas com RLS habilitada” não prova que políticas estejam corretas. A análise de dependências antiga/incompleta também não prova segurança geral (A-01 §§14, 24).

### 9.6 Serviços assíncronos e integração operacional

Possíveis necessidades futuras, sem escolha de implementação:

- Sincronização agendada de dados de colaboradores/Folhas, permissões e fotos do Apdata.
- Ingestão e conciliação de itens, CAs, custos, estoque e movimentos SIGOB.
- Reenvio idempotente de eventos/documentos de e-mail com registro de falha/entrega.
- Rotina controlada de auditoria de divergência e reprocessamento.
- Monitoramento de disponibilidade do motor biométrico e sua estação.
- Eventual processamento de documentos volumosos, condicionado a volume real.

Fila, worker, cron, banco e infraestrutura devem ser escolhidos apenas após volume, latência e confiabilidade requeridos serem levantados.

---

## 10. Infraestrutura, exportação e continuidade

### 10.1 Estado identificado

A-01 indica app com código na raiz, Bun/`bun.lock`, TanStack Start/Router, Supabase/PostgreSQL, Edge Functions Deno, PWA/service worker e ausência de Dockerfile, Compose, CI própria e runbook completo no material consultado. Essas ausências não autorizam supor que a infraestrutura gerenciada não possui backups ou observabilidade — **isso não foi verificado**.

### 10.2 Pontos de decisão antes da migração

| Tema | Alternativas candidatas | Verificação necessária | Estado |
|---|---|---|---|
| Repositório | Monorepo com diretórios, raiz atual adaptada ou outra organização | Dependências, build e versionamento | REQUER_DECISAO |
| Package manager | Preservar Bun; migrar para npm sob teste | Compatibilidade, lockfile e pipelines | REQUER_DECISAO |
| Router e SSR | Manter TanStack; refatorar após justificativa | Rotas autenticadas, SSR, redirects e service worker | REQUER_DECISAO |
| Backend | Manter RPCs/Edge; separar APIs; migrar por módulo | RLS, autenticação, atomicidade e idempotência | REQUER_DECISAO |
| Banco | PostgreSQL gerenciado ou próprio | Replay de migrations, volumes, política de acesso e rollback | REQUER_DECISAO |
| Auth/Storage | Preservar gerenciado ou portar | Sessões, links assinados, buckets, políticas | REQUER_DECISAO |
| Containers e ambiente | Docker Compose/Coolify/outro | Recursos, rede, volumes, secrets, healthchecks | REQUER_DECISAO |
| Logs/backup | Gerenciado, próprio ou híbrido | RPO/RTO, auditoria de restore, alertas | REQUER_DECISAO |

**Decisão já tomada:** *quando* exportar (após correções visuais). **Não decidido:** *como* portar banco e serviços, nem qual stack definitiva utilizar.

### 10.3 Checklist de preservação para exportação futura

- [ ] Inventariar código completo, assets, rotas, funções, configurações e dependências do Lovable.
- [ ] Registrar versão exata de referência e diff das mudanças realizadas durante a auditoria.
- [ ] Exportar funções, migrations e definições necessárias ao banco, sem exportar segredos.
- [ ] Inventariar identidades, papéis, políticas RLS, índices, triggers, funções e privilégios.
- [ ] Separar **exportação de código** de **migração de dados/arquivos/identidade**.
- [ ] Mapear buckets, tamanhos, ACL, retenção, links temporários e volumes, sem copiar dados pessoais sem autorização.
- [ ] Definir versão mínima de runtime e garantia de builds reproduzíveis.
- [ ] Reproduzir banco e testes em ambiente descartável.
- [ ] Registrar riscos de mudança de domínio, cookies, redirect e autenticação.
- [ ] Preparar backup, restore, testes de integridade, rollback e plano de corte antes de migração efetiva.
- [ ] Testar funções externas e motor biométrico em ambiente autorizado.
- [ ] Documentar configuração de ambiente, segredos por referência e healthchecks.

### 10.4 Serviços mínimos e escalabilidade

A necessidade provável de frontend, backend e banco não implica serviços próprios imediatamente. Caso seja escolhida execução independente, avaliar frontend/SSR, servidor de API/RPC, PostgreSQL, autenticador, storage, biometria na estação, integrações externas, fila/cron e observabilidade. **Capacidade e custo não foram estimados**, por falta de volumes e SLAs.

---

## 11. Integrações corporativas e serviços externos

### 11.1 Matriz de integrações obrigatórias

| Sistema | Papel e dados esperados (Q-01) | Estado relatado em A-01 | Questão crítica |
|---|---|---|---|
| **Apdata** | Colaboradores, R.E., Folhas, obra, transferências, fotos e contatos administrativos | Receptores/SQL parciais; conector completo não identificado | Origem de verdade, frequência, exclusões, exceções manuais |
| **SIGOB** | Catálogo, código, descrição, CA, custos, movimento/estoque | Espelhos e tabelas presentes; ingestão/conciliação ausentes | Custo/CA na data, estoque real, reconciliação |
| **Provedor biométrico** | Cadastro, reconhecimento, prova de vida, resultado, referência | Serviço local consumidor, demo e envelope; motor externo não inspecionado | Precisão, fraude, persistência, privacidade e disponibilidade |
| **E-mail corporativo** | PDF do Vale, endereço administrativo e registro de encaminhamento | Handler com provedor Resend, sem validação de entrega real | Sucesso da API ≠ entrega, falhas, bounce e idempotência |

### 11.2 Contratos e perguntas a descobrir por integração

**Apdata:** quais entidades e campos são oficiais; API ou outro mecanismo; autenticação e credenciais; tratamento de inativos, funcionários transferidos e múltiplas Folhas; regra de precedência para acessos `APDATA` e `MANUAL`; foto em formato utilizável; retenção; contatos administrativos; intervalo de atualização; caso de indisponibilidade; reprocessamento e conciliação.

**SIGOB:** fonte de catálogo e CA, disponibilidade e estoque; precisão de custo por transação; referência/ID de movimento; divergências de unidade ou arredondamento; correções retroativas; preservação de custo e CA históricos; sincronização incremental; reprocessamento e reconciliação; comportamento se custo ainda não chegou na hora da retirada.

**Biometria:** fornecedor, arquitetura do motor, licenciamento; grau de acurácia; prova de vida; FAR/FRR conforme política de risco; pré-cadastro por foto versus presença; compatibilidade com câmeras por obra; vínculo entre verificação e retirada; validade temporal; rejeição; indisponibilidade; proteção e descarte de imagens/templates; operação sem internet; exclusão de dados de desligados; incidentes.

**E-mail:** endereço remetente e domínio aprovado; autenticação de domínio; fontes de destinatários; status diferenciados `GERADO`, `SUBMETIDO`, `ACEITO_PELO_PROVEDOR`, `ENTREGUE`, `FALHOU`; retentativa idempotente; webhook/status; evidência de envio; proteção do link/arquivo e validade temporal.

### 11.3 Critérios para considerar uma integração validada

1. Contrato funcional e técnico identificados, sem segredos em documentação.
2. Responsável MCM e responsável do sistema fornecedor designados.
3. Ambiente de teste ou método seguro de homologação disponível.
4. Campos e origem de verdade mapeados; dados pessoais minimizados.
5. Autenticação, autorização, limite de taxa e custo avaliados.
6. Falha, timeout, retry, idempotência e reconciliação definidos.
7. Evidência de execução real com dados autorizados e teste de caso negativo.
8. Rastreabilidade e monitoramento de sucesso/falha.
9. Privacidade e retenção avaliadas quando aplicável.
10. Critérios de aceite formalmente aprovados pelas áreas.

### 11.4 Prioridade e natureza dos bloqueios

**Apdata/SIGOB e biometria** são dependências centrais para a operação corporativa definida pelo idealizador. Não podem ser tratadas como melhorias cosméticas. **E-mail** é necessário ao fluxo declarado de Vale, embora o momento de sua entrega possa ser escalonado apenas num piloto delimitado e aprovado.

---

## 12. Distribuição, movimento de interface e IA

### 12.1 Distribuição e presença pública

- **Produto corporativo interno:** não há necessidade declarada de landing page, geração de leads, mídia paga, conversão comercial ou SEO de aquisição.
- **Verificação pública documental:** A-01 relata `/verificar-documento/$protocolo`. Essa rota merece teste de enumeração de protocolos, privacidade, exposição mínima, disponibilidade e indexação adequada; sua existência **não cria uma necessidade de marketing**.
- **Decisão:** não incluir esforço de aquisição digital no escopo atual; revisar se a rota pública deve ser indexável, conforme política corporativa.

### 12.2 Movimento e microinterações

| Contexto | Valor potencial | Necessidade de motion especializada? | Risco |
|---|---|---|---|
| Carregamento de pedidos, documentos e indicadores | Mostrar progresso, evitar repetição | Não, padrão leve pode bastar | Falsa sensação de sucesso |
| Biometria | Exibir aguardando, capturando, aprovado, rejeitado | Talvez, somente se facilitar compreensão | Animar “sucesso” sem validação real |
| Upload de contingência | Informar processamento e conclusão | Não, feedback simples | Duplicação e envio incompleto |
| Sincronização/uso offline | Avisar limite e pendências | Não, mensagens persistentes prioritárias | Induzir retirada digital offline |
| Mudança de status/decisão de Vale | Clareza de resultado | Não, transição discreta é suficiente | Confundir decisão com entrega |
| Gráficos gerenciais | Orientar leitura | Não há evidência de necessidade | Distrair e ocultar dados parciais |

**Direção:** motion pragmática e orientada a status. Definir alternativa de movimento reduzido quando houver animação relevante, evitar layout shift e garantir que resultado crítico seja textual. Não justificar biblioteca adicional sem necessidade demonstrada.

### 12.3 Uso de inteligência artificial

O questionário descreve **reconhecimento facial especializado**, não IA generativa, chat, agentes, memória, RAG, ferramentas nem orquestração de modelos. Não existe evidência suficiente para propor esses recursos nesta versão.

| Capacidade | Evidência de necessidade | Direção |
|---|---|---|
| Motor biométrico facial | DECLARADO; implementação parcial reportada | Investigar como integração de identidade com segurança e privacidade |
| Chat/assistente de IA | Não declarada | Fora do escopo atual |
| Agentes/automações por LLM | Não declaradas | Fora do escopo atual |
| RAG, embeddings, memória, modelos externos | Não declarados | Fora do escopo atual |
| Governança de decisões automáticas | Relevante para biometria como decisão de identidade | Analisar requisitos técnicos e legais sem presumir IA generativa |

---

## 13. Plano de validação e critérios de evidência

As atividades são **planejadas**, não executadas. Executá-las exige ambiente apropriado, autorização e proteção de dados.

### 13.1 Pacotes de validação

| ID | Atividade | Método | Evidência esperada | Dono sugerido | Momento |
|---|---|---|---|---|---|
| **VAL-01** | Validar problema e dores | Entrevistas/observação com TST, Almoxarife, SMS, Gestor | Registros de jornada, tempo, exceções | Produto/SMS | Antes de fechar requisitos críticos |
| **VAL-02** | Conferir arquitetura existente | Export/inspeção estática independente e comparação A-01 | Inventário confirmado/diferenças | TI/Engenharia | Após exportação ou acesso controlado |
| **VAL-03** | Testar permissões | Matriz de identidades sintéticas por papel/obra | Testes positivos/negativos de UI e backend | QA/Segurança | Homologação técnica |
| **VAL-04** | Testar retirada/aceite e concorrência | Cenários com várias tentativas, duplo clique e reenvio | Não duplicar retirada, aceite ou prova | QA/Backend | Antes de operação |
| **VAL-05** | Testar offline/contingência | Queda de rede simulada e retorno | Nenhum aceite digital offline; ficha anexada | SMS/QA | Antes de piloto |
| **VAL-06** | Homologar biometria | Ensaio controlado em condições reais de obra | Taxas, logs, falhas, prova de vida, descarte | TI/Segurança/SMS | Bloqueador de piloto digital |
| **VAL-07** | Homologar Apdata | Integração sandbox/contrato, Folhas, transferências | Divergência, reprocessamento, exceções preservadas | RH/TI | Antes de operação |
| **VAL-08** | Homologar SIGOB | Catálogo, CA, custo, estoque, movimento e correção | Reconciliação por ID/data e trilha | Materiais/TI | Antes de operação |
| **VAL-09** | Verificar histórico | Mudança de severidade/regra, correção de custo e transferência | Snapshot/histórico conforme decisão formal | SMS/TI | Antes de indicadores confiáveis |
| **VAL-10** | Usabilidade e responsividade | Teste de tarefas em todas as rotas, dispositivos e teclado | Falhas, tempo, prints, melhorias | Design/Produto | Antes de fechar interface |
| **VAL-11** | Paginação e falhas | Dataset sintético acima de 500, erro/timeout e lista vazia | Cobertura completa, recuperação, mensagens | Frontend/QA | Lote de correções aprovado |
| **VAL-12** | Documentos e e-mail | Impressão A4 multipágina, QR, fluxo de Vale e eventos do provedor | PDF íntegro, logs de envio/entrega/falha | SMS/TI | Homologação |
| **VAL-13** | Segurança e LGPD | Avaliação jurídica e técnica, revisão de permissões/retenção | Pareceres e controles aprovados | Jurídico/Privacidade/TI | Bloqueador de produção |
| **VAL-14** | Exportação e restauração | Build reprodutível, replay SQL, storage, autenticação e backup | Relatório de recuperação e equivalência | TI/Infra | Antes de migração |
| **VAL-15** | Integridade de mudanças Lovable | Diff, checklist por tela, testes regressivos | Registro de alterações sem mudança de regra | Frontend/QA | Cada lote visual |

### 13.2 Condições de aceitação de evidência

Para cada atividade registrar: objetivo, ambiente, versão/commit quando existir, perfil de teste, dados sintéticos/autorizados, roteiro, resultado, erro/log, evidência verificável, data, responsável e decisão. Não anexar fotos de colaboradores ou templates biométricos em documentos públicos.

**Proibição operacional:** não executar testes de segurança invasivos, importação de dados corporativos ou entrega real sem autorização. Para transações, preferir ambiente descartável ou homologação segregada.

### 13.3 Critérios de conclusão da investigação

- Valor/problema revisados com pelo menos representantes de cada jornada crítica.
- Decisões bloqueadoras atribuídas, respondidas ou formalmente isoladas do escopo de execução.
- Contratos de dependências corporativas identificados ou registrados como bloqueios com plano de coleta.
- Requisitos/fluxos candidatos distinguem explicitamente comportamento desejado de implementação reportada.
- UX de telas e estados documentada; correções no Lovable priorizadas sem alterar domínio.
- Maturidade e riscos revisados com responsáveis, com evidência rastreável.

---

## 14. Matriz de hipóteses, evidências e decisões

A matriz expandida é a principal rastreabilidade entre hipótese, fonte, avaliação, decisão candidata e documentação posterior.

| Hipótese | Tipo | Evidência / confiança | Resultado | Encaminhamento | Risco residual | Destino | Dono sugerido |
|---|---|---|---|---|---|---|---|
| H-VAL-01 | Valor | Q-01 / alta como declaração | PENDENTE | Medir em piloto | Valor não quantificado | Requisitos, Métricas | Produto/SMS |
| H-VAL-02 | Valor | Q-01+A-01 / média | PARCIAL | Testar rastreabilidade documental | Evidência não homologada | Funcional, Segurança | SMS/TI |
| H-VAL-03 | Valor | Q-01 / média | PENDENTE | Validar dashboards com SIGOB | Indicador incorreto | Requisitos, Métricas | Gestor/Financeiro |
| H-VAL-04 | Valor | Q-01+A-01 / média | PENDENTE | Exercitar transferência e exceção | Acesso indevido | Requisitos, Integrações | RH/TI |
| H-VAL-05 | Valor | Q-01 / média | PENDENTE | Simular contingência | Falta de prova ou bypass | Funcional, Qualidade | SMS/Almoxarifado |
| H-SOL-01 | Solução | A-01 / média | PARCIAL | Preservar e auditar base | Dependência Cloud | Arquitetura | TI |
| H-SOL-02 | Solução | Q-01+A-01 / média | PARCIAL | Teste de concorrência | Duplicação | Requisitos, QA | Backend |
| H-SOL-03 | Solução | Q-01+A-01 / média | CONFLITO | Bloquear decisão de caminhos legados | Aceite inseguro | Requisitos, Funcional, Segurança | SMS/TI |
| H-SOL-04 | Solução | Q-01+A-01 / média | CONFLITO | Definir ciência/entrega | Impedimento do EPI | Requisitos, Funcional | Gestão/SMS |
| H-SOL-05 | Solução | Q-01+A-01 / média | PARCIAL | Validar PDF/integridade | Documento incompleto | Funcional, QA | SMS |
| H-TEC-01 | Técnica | A-01 / média | PARCIAL | Testar permissão negativa | Exposição de custos | Segurança, QA | TI |
| H-TEC-02 | Técnica | A-01 / média | PENDENTE | Homologar serviço facial | Falha de identidade | Integrações, Segurança | TI/Segurança |
| H-TEC-03 | Técnica | A-01 / média | CONTRARIADA_PELO_RELATO | Definir snapshot histórico | Distorção retroativa | Requisitos, Banco | SMS/TI |
| H-TEC-04 | Técnica | A-01 / média | PARCIAL | Versionar retificações após decisão | Valor histórico mutável | Banco, Integrações | Financeiro/TI |
| H-TEC-05 | Técnica | A-01 / média | PARCIAL | Integrar Apdata de fato | Vínculos incorretos | Integrações, Backend | RH/TI |
| H-TEC-06 | Técnica | A-01 / média | PARCIAL | Integrar SIGOB de fato | CA/custo/estoque desatualizado | Integrações, Backend | Materiais/TI |
| H-TEC-07 | Técnica | A-01 / média | PARCIAL | Diferenciar status de envio/entrega | Comprovante inadequado | APIs, Integrações | Administrativo/TI |
| H-TEC-08 | Técnica | A-01 / alta como relato | CONTRARIADA_PELO_RELATO | Paginação e erro explícito | Dados invisíveis | Frontend, APIs, QA | Frontend/TI |
| H-TEC-09 | Técnica | A-01 / média | PENDENTE | Export/replay/restore | Perda de serviço/dado | Arquitetura, Infra | TI |
| H-TEC-10 | Técnica | E-01 + A-01 / média | PENDENTE | Diff e teste visual/regressão | Alteração acidental de domínio | Frontend, QA | Frontend/TI |
| H-EXP-01 | Experiência | Q-01 / média | PENDENTE | Teste com TST | Retrabalho | Design, Frontend | Produto |
| H-EXP-02 | Experiência | A-01 / média | PARCIAL_COM_CONFLITO | Corrigir linguagem após regra aprovada | Erro operacional | Design, Funcional | SMS/Design |
| H-EXP-03 | Experiência | A-01 / média | CONTRARIADA_PELO_RELATO | Estados de falha separados | Decisão com vazio falso | Design, Frontend | Frontend |
| H-EXP-04 | Experiência | A-01 / média | PENDENTE | Teste mobile autenticado | Interface impraticável | Design, Frontend | Design |
| H-EXP-05 | Experiência | A-01 / média | PARCIAL | Teste de obra/perfil | Acesso/confusão | Segurança, Frontend | TI/Gestão |
| H-EXP-06 | Experiência | A-01 / média | PENDENTE | Teste A4 multipágina | Ficha ilegível | Design, Frontend | SMS |

**Leitura da matriz:** nenhuma decisão de técnica biométrica, custo histórico, permissões, descontos ou arquitetura está aprovada; seus resultados negativos/parciais requerem validação e resolução antes de liberar implementação correspondente.

---

## 15. Riscos, impactos e mitigações

A probabilidade/impacto abaixo são **estimativas qualitativas de triagem**, ainda não calculadas com dados de incidentes. Severidade não é classificação formal de vulnerabilidade.

| ID | Categoria | Risco | Prob. | Impacto | Mitigação proposta | Dono sugerido |
|---|---|---|---|---|---|---|
| **RIS-01** | Segurança/Operação | RPCs antigas permitem aceite fora da biometria atual | Alta | Crítico | Decidir legado e uniformizar políticas de novos aceites, testar negativas | SMS/TI |
| **RIS-02** | Biometria | Motor facial local/antifraude não homologado | Alta | Alto | PoC supervisionada, critérios de acurácia, prova de vida e contingência | TI/Segurança |
| **RIS-03** | Integração | Apdata não alimenta automaticamente colaboradores/Folhas | Alta | Alto | Contrato, ingestão idempotente, reconciliação e alarme | RH/TI |
| **RIS-04** | Integração | SIGOB não concilia saldo/movimento/custo | Alta | Alto | Fonte de verdade, eventos, correção versionada | Materiais/TI |
| **RIS-05** | Dados | Mudança de regra/severidade altera classificação histórica | Alta | Alto | Definir recorte temporal/snapshot de regra no evento | SMS/TI |
| **RIS-06** | Financeiro | Custo histórico mutável sem trilha suficiente | Alta | Alto | Definir retificação auditada e testes de imutabilidade | Financeiro/TI |
| **RIS-07** | Produto | Ciência/decisão do Vale condiciona conclusão da entrega | Média | Alto | Exemplo real aprovado, separar eventos, sem bloquear EPI | SMS/Gestão |
| **RIS-08** | Experiência | Erros exibidos como lista vazia ou “não encontrado” | Alta | Alto | Estados explícitos e retry seguro | Frontend |
| **RIS-09** | Experiência/Dados | Busca limitada aos últimos 500 registros | Alta | Alto | Filtros/paginação completos com contagem | Frontend/Backend |
| **RIS-10** | Segurança | RLS sem teste negativo por perfil/obra | Média | Crítico | Matriz de testes, revisar payloads e cache | Segurança/QA |
| **RIS-11** | Privacidade | Uso biométrico sem política/fornecedor auditado | Alta | Crítico | Avaliação jurídica e mapeamento técnico completo | Privacidade/TI |
| **RIS-12** | Continuidade | Estação/câmera/rede indisponível impede fluxo digital | Alta | Alto | Diagnóstico por obra, contingência física e regularização | Almoxarifado/TI |
| **RIS-13** | Qualidade | Sem testes automatizados encontrados | Alta | Alto | Testes transacionais, integração e E2E onde aprovados | QA/TI |
| **RIS-14** | Infraestrutura | Exportação incompleta da dependência Cloud | Média | Crítico | Inventário, comparação e restauração antes de migrar | Arquitetura/TI |
| **RIS-15** | Documentos | Aceitação de e-mail confundida com entrega final | Média | Médio | Eventos de status, idempotência e auditoria | Administrativo/TI |
| **RIS-16** | Governança | Sponsor, volumes e metas não identificados | Alta | Médio | Nomear responsáveis, baseline e indicadores | Gestão |
| **RIS-17** | Frontend | Refatoração visual quebra rotas ou ações conectadas a RPC | Média | Alto | Escopo por tela, diff, rollback, teste de regressão | Frontend/QA |
| **RIS-18** | Dados | Importação não transacional cria registros parciais | Média | Médio | Validar atomicidade ou relatório confiável de parcialidade | TI |
| **RIS-19** | Histórico | Comparativos por vínculo atual mudam leituras do passado | Média | Alto | Validar função/obra no momento do movimento | RH/Gestão |
| **RIS-20** | Configuração | Bootstrap chama RPC ausente; fallback local de perfil | Média | Alto | Reconciliar contrato e negar privilégios por omissão | TI/Segurança |

### 15.1 Riscos que impedem homologação plena

A-01 identifica explicitamente bloqueios de integração, biometria, caminhos legados, histórico e ausência de provas de testes/segurança/restauração. Estes devem permanecer **impedimentos de homologação corporativa**, mesmo que o frontend seja refinado e a compilação esteja aprovada.

---

## 16. Registro de decisões e dependências

### 16.1 Decisão confirmada

| ID | Tema | Estado | Descrição | Origem |
|---|---|---|---|---|
| **DEC-DISC-001** | Ordem de trabalho | **DECIDIDO** | Definir produto e interface, corrigir seletivamente no Lovable, validar e somente depois exportar ao GitHub MCM. | E-01 |

### 16.2 Decisões pendentes (sem aprovação tácita)

| ID | Tema | Alternativas/questões | Responsável sugerido | Consequência se não resolvida |
|---|---|---|---|---|
| **DEC-DISC-002** | Legado de assinatura/aceite | Somente histórico ou exceção formal sob política? | SMS/TI/Produto | Novas retiradas fora da regra biométrica |
| **DEC-DISC-003** | Motor facial | Fornecedor, liveness, modelo central/estação, retenção e licenças | TI/Segurança | Entrega digital não homologável |
| **DEC-DISC-004** | Vale Desconto | Separar entrega de ciência/decisão e evento de custo | SMS/Gestão/RH/Jurídico | Bloqueio indevido da entrega |
| **DEC-DISC-005** | Histórico de periodicidade | Snapshot da regra, recálculo atual separado ou versão auditada | SMS/Produto/TI | Indicadores históricos inconsistentes |
| **DEC-DISC-006** | Retirada anterior | Apenas concluída ou qualquer não cancelada | SMS/Almoxarifado | Antecipação falsa |
| **DEC-DISC-007** | Correções de custo | Retificação versionada, estorno ou atualização com trilha | Financeiro/SIGOB/TI | Perda de confiabilidade financeira |
| **DEC-DISC-008** | Recorte temporal de obra/função | Vínculo na data ou cadastro atual | RH/Apdata/Gestão | Comparativo distorcido |
| **DEC-DISC-009** | Arquitetura e dados pós-exportação | Cloud, híbrido, próprio; plano de preservação | TI/Arquitetura | Migração sem equivalência |
| **DEC-DISC-010** | R.E. e importação | Identificador somente numérico? preservar telefone original? | RH/Produto | Perda de registros/cadastro incompleto |
| **DEC-DISC-011** | Biometria e privacidade | Finalidade, base legal, retenção, responsável e descarte | Jurídico/Privacidade | Tratamento inadequado de dado sensível |
| **DEC-DISC-012** | Respostas de integrações | Frequência, retentativa, conciliação, SLA e monitoramento | TI/Provedores | Dados obsoletos ou parciais |
| **DEC-DISC-013** | Critérios do piloto/rollout | Obras, volume, prazo, critérios e contingência | Sponsor/SMS | “MVP” confundido com operação plena |
| **DEC-DISC-014** | Patrocínio e metas | Sponsor, PO, aprovadores, baseline e KPIs | Gestão MCM | Ausência de aceite formal |
| **DEC-DISC-015** | Consulta histórica pelo TST | Tela/rota e recorte por obra; evitar vazamento de dados | Produto/SMS/TI | Divergência entre matriz e UI |

**Estado de DEC-DISC-002 a DEC-DISC-015:** `REQUER_DECISAO`. Não preencher decisões como “aprovadas” apenas porque uma alternativa foi recomendada.

### 16.3 Direcionamento de responsável e data

As designações são **papéis sugeridos**, não nomes ou delegações já confirmadas. Datas limite de decisão, cronograma de implantação e orçamento: **NAO_IDENTIFICADO**.

---

## 17. Higienização da aplicação criada no Lovable

| Verificação | Resultado nesta fase | Evidência | Encaminhamento |
|---|---|---|---|
| Problema real fundamentado | **PARCIAL** | Q-01 relata dores; sem observação de campo | Entrevistas e baseline |
| Valor com usuários representativos | **PENDENTE** | Ausência de pilotos/medições | Testes de jornadas |
| Código real versus visual | **PARCIAL** | A-01 aponta SQL/RPC e funções; sem teste fim a fim | Inspeção independente |
| Mocks/simulações identificados | **PARCIAL** | Demo facial e antifraude experimental | Isolar demonstração de produção |
| Auth/RBAC efetivos | **PENDENTE** | RLS e funções reportadas sem testes negativos | Matriz por perfil/obra |
| Integrações/custos avaliados | **PARCIAL** | Receptores sem conectores completos | Descoberta especializada |
| Dashboards vinculados a dados de origem | **PARCIAL** | RPCs, mas SIGOB ainda incompleto | Conciliação e estados de erro |
| Design tokens e componentes | **PARCIAL** | Há tokens; impressão usa cores diretas | Inventariar e corrigir seletivamente |
| Experiência mobile autenticada | **PENDENTE** | Somente login testado visualmente | Testes de tela por tela |
| Feedback para erro e consultas | **PARCIAL** | Falha como vazio, limite 500 | Correções de UX + backend quando necessário |
| Motion por valor real | **PARCIAL** | Potencial de feedback sem validação de necessidade complexa | Movimentos simples e acessíveis |
| Necessidade de agentes/IA generativa | **NÃO IDENTIFICADA** | Q-01 não solicita | Não incluir por padrão |
| MVP limitado e aprovado | **PENDENTE** | Recortes candidatos no B-01 | Aprovação formal |
| Decisões críticas registradas | **SIM, COMO PENDÊNCIAS** | C-01/B-01 e este registro | Validar e atualizar Decision Log |
| Alterações feitas na auditoria | **RELATADAS** | Dois arquivos e dependências alterados no Lovable | Capturar diff/baseline |
| Segurança atual | **NÃO COMPROVADA** | Auditoria de segurança antiga/incompleta | Avaliação técnica atual |

### 17.1 Registros de alteração durante a própria auditoria

A-01 informa exceções à instrução de somente leitura: modificações em `src/routes/_authenticated/documentos.emitidos.$documentoId.tsx`, `src/routes/__root.tsx`, `package.json`, `bun.lock` e atualização de dependências. É necessário **registrar a diferença real** antes dos próximos prompts corretivos. Não afirmar que a auditoria preservou byte a byte o aplicativo.

### 17.2 Perguntas de aceite para comportamentos herdados

- A função existe **no banco em execução** ou apenas em migration/arquivo?
- Quem pode chamá-la diretamente, com ou sem a interface?
- A resposta conserva ID, evento e snapshot temporal?
- Quais estados aparecem em falha, offline, ausência de dados ou permissão negada?
- Uma ação repetida cria duplicidade?
- A comprovação é visual ou respaldada por registro persistido?
- O resultado foi testado com usuário sem permissão, obra diferente e dado antigo?

---

## 18. Escopo de correções permitidas no Lovable

**Propósito:** reduzir inconsistências de interface antes da exportação, com mudanças rastreáveis, sem introduzir migração técnica prematura.

### 18.1 Candidatas de frontend/design, sujeitas à especificação e aprovação

| Frente | Intervenção candidata | Pré-condição | Tipo |
|---|---|---|---|
| Consistência visual | Unificar tokens, raios e tipografia, inclusive carga efetiva de fonte | Identidade MCM validada | UX/UI |
| Documentos | Revisar cores diretas, estilos A4 e responsividade de leitura | Teste de impressão e preservação do conteúdo | UX/UI |
| Mensagens operacionais | Corrigir texto de “assinatura” no contexto de biometria | Regra de contingência e legado explicitada | Conteúdo/UX |
| Estados de requisição | Separar loading, vazio, erro e proibido | Contratos atuais de consulta compreendidos | UX/Frontend |
| Estados offline | Explicar limitações e pendências sem sugerir aceite digital offline | Nenhuma mudança de semântica no servidor | UX/Frontend |
| Ações e formulários | Melhorar validação visual e feedback sem duplicar transações | Critérios funcionais definidos | UX/Frontend |
| Navegação | Tornar menus e rotas coerentes com perfis, com negativa clara | Matriz de autorização validada | UX/Frontend |
| Responsividade | Ajustar tabelas, diálogos, formulários e dashboards | Teste em rotas autenticadas | UX/UI |
| Componentização | Extrair componentes repetidos em pequenos lotes | Teste de regressão por fluxo | Frontend |
| Listagens | Implementar interface de filtros/paginação se RPC suportar | Verificar backend; não prometer completude falsa | Frontend condicionado |

### 18.2 Mudanças que **não** devem ser introduzidas como simples ajuste visual

- Alterar, revogar ou publicar políticas RLS ou funções SQL.
- Alterar esquema/migrations, triggers, índices, dados ou regras de custo/histórico.
- Mudar a interpretação de biometria, aceitar demo como identidade, reativar assinatura offline ou concluir entrega sem validação exigida.
- Criar conectores reais Apdata/SIGOB/e-mail sem contrato e autorização.
- Habilitar cadastro irrestrito, conceder papéis por fallback do cliente ou liberar custos por mudança de menu.
- Reescrever frontend ou trocar package manager/roteador para adequação estética.
- Executar deploy/migração ou manipular pessoas, fotos ou materiais reais.

### 18.3 Método de implantação das correções no Lovable

1. Definir lote de telas e critérios de aceite aprovados.
2. Registrar snapshot/baseline de arquivos, dependências e telas antes do lote.
3. Preparar prompt neutro e com **escopo explícito de arquivos e exclusões**, sem termos de metodologias externas.
4. Aplicar mudanças mínimas; solicitar diff de arquivos efetivamente alterados.
5. Confirmar que backend, policies, migrations e funções não sofreram alterações.
6. Executar build e validar login, permissão, solicitação, retirada, documentos e indicadores afetados em ambiente de teste seguro.
7. Registrar evidências, regressões e decisões pendentes.
8. Prosseguir para outro lote somente após avaliação do anterior.

---

## 19. Handoffs para produto, interface e engenharia

Os itens a seguir são **entradas para futuros documentos**, não novos contratos ou alterações já autorizadas.

| Destino | Conteúdo a transportar | Decisões/bloqueios |
|---|---|---|
| **Requisitos do Sistema** | Regras R-DOM-01–10, prioridades, RBAC, fluxos offline, custos, histórico, integrações e critérios de aceite | Legado, Vale, periodicidade, custos, acesso por obra |
| **Especificação Funcional** | Passos, alternativas, exceções, estados e mensagens das nove jornadas | Ciência de Vale, foto ausente, falha biométrica, contingência |
| **Design System** | Identidade MCM, tokens, tipografia, tabelas, badges, forms, erros, A4, responsividade e acessibilidade | Padrão visual e mensagens críticas |
| **Frontend** | Treze rotas, TanStack, filtros/paginação, cache, offline, componentes e limites por perfil | Dependência dos contratos de consulta; fluxo visual não libera acesso |
| **Arquitetura** | Evolução incremental, Cloud, funções SQL, SSR, Auth, Storage, RLS, export/restore | Modelo final, fronteiras de backend |
| **Backend** | Ciclo de pedido, retirada, aceite, idempotência, legacy, custos, Vale e eventos | Regra final de negócio e caminhos permitidos |
| **APIs e Contratos** | RPCs atuais, filtros/paginação, biometria, Apdata, SIGOB, PDF/e-mail, erros e versionamento | Sem contratos definitivos nesta fase |
| **Banco de Dados** | Tabelas relatadas, snapshots, vínculos temporais, trilha, índices e replay | Imutabilidade e retificação |
| **Infraestrutura** | Ambientes, proteção de segredo, motor local, storage, volumes, backup e restore | Operação própria/gerenciada, SLA |
| **Segurança e Proteção de Dados** | Biometria, LGPD, RBAC/ABAC, RLS, dados locais, portal público, auditoria | Governança jurídica e testes independentes |
| **Testes e Qualidade** | VAL-01–15, transações, concorrência, dados históricos, negativas de acesso, regressão de UI | Ambiente de testes e critérios finais |
| **Documentação Operacional** | Evidências, mensagens, manuais de contingência, integração e trilhas | Revisão SMS/Almoxarifado |
| **Automação de entrega** | Build reprodutível, checks, testes, segregação de ambientes, deploy | Dependente da arquitetura |
| **Observabilidade** | Logs de integração, biometria, e-mail, falhas e rastreabilidade sem dados sensíveis | Ferramenta, retenção, alertas |
| **Governança e treinamento** | Responsáveis, decisão, pilotos, treinamento de TST/Almoxarife/SMS/Gestor | Sponsor e autorizações |
| **Indicadores e Dashboards** | KPIs candidatos com origem, recorte temporal e baseline pendente | SIGOB, Apdata e regras de tempo |
| **Integrações Externas** | Apdata, SIGOB, biometria, e-mail: contratos, autenticação, falhas, retry e conciliação | Providers e ambientes pendentes |
| **Distribuição/SEO** | Verificação pública documental e privacidade | Marketing não aplicável; indexação a avaliar |
| **Microinterações** | Feedback de loading, câmera, upload, sincronização e estados | Sem proposta de animação complexa por padrão |
| **IA Orquestrada** | Ausência de demanda para agentes/LLMs; motor biométrico como integração específica | Não abrir escopo generativo |

### 19.1 Rastreabilidade de exemplos críticos

| Descoberta | Requisito candidato | Fluxo de detalhamento | Interface afetada | Camada técnica futura | Teste |
|---|---|---|---|---|---|
| Sem custo para TST/Almoxarife | Controle de custos por perfil/obra | Consulta operacional versus financeira | Solicitações, histórico, dashboard | RLS, RPC e autorização | Teste negativo de dados |
| Entrega biométrica única | Confirmação exclusiva, válida e não reutilizável | Atendimento até retirada concluída | Detalhe da retirada | Edge/RPC + provedor | Reuso, expiração, rejeição |
| Sem aceite digital offline | Contingência física e regularização | Queda de conexão | Solicitação, modal offline | Regras de servidor, Storage | Offline/reconexão |
| História preservada | Imutabilidade/versionamento | Entrega e correção posterior | Auditoria e documentos | Eventos e snapshots | Mudança de regra e custo |
| Busca completa | Paginação e estados explícitos | Localizar entrega antiga | Solicitações, retiradas, auditoria | RPC/API/paginação | >500 + falhas |
| Vale sem bloquear entrega | Eventos financeiro/operacional separados | Perda, retirada, decisão | Dashboard e retirada | Regras Vale e e-mail | Fluxos alternativos |

---

## 20. Maturidade, critérios de aceite e recomendação

### 20.1 Nível de maturidade da descoberta

| Nível | Critério | Situação nesta versão |
|---|---|---|
| 1 | Hipóteses iniciais registradas | Atendido |
| 2 | Evidências documentais coletadas | Atendido, com ressalvas de fontes |
| **3** | Hipóteses classificadas com resultados documentais e validações pendentes explícitas | **PROVISORIAMENTE ATINGIDO** |
| 4 | Direção de solução e experiência validada com responsáveis e evidências operacionais | **NÃO ATINGIDO** |
| 5 | Discovery aprovado, bloqueios críticos resolvidos e handoff executável | **NÃO ATINGIDO** |

**Classificação:** **Nível 3 provisório de maturidade documental**, sem equivalência com o “Nível 4 — integração parcial” que A-01 atribuiu ao sistema. Não há maturidade suficiente para autorizar produção, biometria definitiva ou migração técnica.

É possível elaborar **minutas de requisitos, fluxos e design** com rastreabilidade e bloqueios explícitos. Não é adequado tratar essas minutas como autorização para implementar uma hipótese de domínio ainda pendente.

### 20.2 Critérios de aceite do documento

| CA | Verificação | Situação |
|---|---|---|
| CA-01 | Problema claro, público e fontes identificados | ATENDIDO documentalmente |
| CA-02 | Hipóteses de valor, solução, técnica e experiência registradas | ATENDIDO |
| CA-03 | Cada hipótese contém validação e resultado/pendência | ATENDIDO |
| CA-04 | Usuários, jornadas, permissão e contexto mapeados | ATENDIDO, sem entrevista |
| CA-05 | MVP e fase visual distinguidos | ATENDIDO, aprovação do piloto pendente |
| CA-06 | Implicações de design/frontend identificadas | ATENDIDO |
| CA-07 | Implicações de backend, API, banco, segurança e infraestrutura | ATENDIDO |
| CA-08 | Riscos com probabilidade, impacto, mitigação e dono sugerido | ATENDIDO |
| CA-09 | Recomendação de avanço registrada | ATENDIDO como recomendação, não decisão formal |
| CA-10 | Handoff para etapas seguintes | ATENDIDO |
| CA-11 | Estado atual incorporado sem confundir código e validação | ATENDIDO |
| CA-12 | Repositório, exportação, Cloud, backup e continuidade tratados | ATENDIDO |
| CA-13 | Sequência Lovable → GitHub → evolução técnica preservada | ATENDIDO |
| CA-14 | Sumário e estrutura completa de análise | ATENDIDO |
| CA-15 | Cenário de aplicação existente orientou o diagnóstico | ATENDIDO |
| CA-16 | Decisões registradas ou encaminhadas | ATENDIDO como lista pendente |
| CA-17 | Integrações externas avaliadas | ATENDIDO; viabilidade não homologada |
| CA-18 | Aquisição/SEO avaliados quanto à pertinência | ATENDIDO — não aplicável ao núcleo |
| CA-19 | Evidências/documentação e governança consideradas | ATENDIDO |
| CA-20 | Síntese executiva estruturada | ATENDIDO |
| CA-21 | Matriz hipótese→evidência→resultado→decisão→destino | ATENDIDO |
| CA-22 | Nível de maturidade classificado | ATENDIDO, provisório |
| CA-23 | Validação, requisito, fluxo, arquitetura e implementação distintos | ATENDIDO |
| CA-24 | Revisão da origem Lovable e mocks/legado | ATENDIDO |
| CA-25 | Sinais de stack/repositório e exceções considerados | ATENDIDO, sem impor troca de tecnologia |
| CA-26 | Hipóteses pendentes não convertidas em requisitos aprovados | ATENDIDO |
| CA-27 | Procedimento de revisão assistida por IA aplicado com fontes e limitações | ATENDIDO |
| CA-28 | Motion e microinterações avaliados | ATENDIDO — feedback simples prioritário |
| CA-29 | Necessidade de IA/agents avaliada | ATENDIDO — não identificada no produto |
| CA-30 | Não foi incluído escopo de IA/motion complexo sem evidência | ATENDIDO |

### 20.3 Recomendação para decisão

**Recomendação técnica e de produto: AJUSTAR E SEGUIR COM CONDIÇÕES.**

- **Seguir imediatamente** com elaboração/revisão dos requisitos, especificação funcional e definição da interface, usando o estado atual como evidência relatada e registrando bloqueios.
- **Prosseguir com correções visuais no Lovable somente após definição de escopo por tela**, com regressão e registro de diferenças.
- **Não autorizar**, nesta etapa, bypass de biometria, mudança de histórico/custo, migração de dados, alteração de regras SQL ou publicação corporativa.
- **Manter como bloqueadores de operação**: biometria homologada, conformidade da privacidade, integrações e conciliação, testes de segurança/permissão, regras históricas, backup/restore e aprovação formal.

**Responsável pela decisão final:** a designar pela MCM.  
**Data de aprovação:** não informada.  
**Estado atual:** recomendação apresentada para revisão, **sem aprovação presumida**.

---

## 21. Evidências, próximos passos e conclusão

### 21.1 Índice de evidências utilizadas

| Referência | Seções mais relevantes | Aplicação |
|---|---|---|
| Q-01 | Objetivo, regras, usuários, dependências e critérios de conclusão | Declarações do negócio |
| A-01 §§1–2 | Escopo, maturidade e limitações da auditoria | Estado técnico relatado |
| A-01 §§3–6 | Estrutura, stack, telas e design | Interface e arquitetura existente |
| A-01 §§7–9 | Funções, estados, perfis e acessos | Fluxos e segurança |
| A-01 §§10–13 | Backend, APIs, banco e integrações | Viabilidade técnica |
| A-01 §§14–18 | Segurança, mocks, exportação e achados A01–A20 | Riscos e testes |
| A-01 §§19–25 | Decisões, recomendações e limites | Bloqueios e priorização |
| C-01 | Hipóteses, causas, impacto e jornadas | Alinhamento contextual |
| B-01 | Visão, escopo, MVP, estratégia e decisões | Continuidade e priorização |
| E-01 | Diretriz de manter o Lovable antes de exportar | Sequência de execução confirmada |

### 21.2 Próximas ações propostas

1. Obter aprovação da **classificação documental** e confirmar donos de cada decisão crítica.
2. Preencher **Requisitos do Sistema**, mantendo os identificadores de domínio, evidências e bloqueios desta descoberta.
3. Preencher **Especificação Funcional** com fluxos, alternativas, exceções e critérios de aceite, sem inventar decisões pendentes.
4. Receber os modelos-base atualizados de **Design System** e **Frontend** quando chegar a etapa correspondente; usar as telas existentes como referência e não como prova de validação.
5. Preparar lotes de correção no Lovable com nomes neutros de documentos, escopo restrito a UI e teste de regressão.
6. Validar interface e comportamento; capturar baseline e histórico das mudanças.
7. Exportar código ao GitHub MCM após a fase visual aprovada; conservar o plano de serviços gerenciados separado da exportação.
8. Com acesso ao código e ambiente de homologação, verificar tecnicamente A-01 e aprofundar arquitetura, integrações, segurança e testes.
9. Agendar validações de campo e corporativas ainda pendentes, especialmente biometria, histórico, Vale e dados externos.

### 21.3 Conclusão

A descoberta documental indica **valor operacional plausível e uma base de software já significativa**, mas revela incertezas críticas para uma operação corporativa íntegra. O caminho de menor risco, nesta fase, é **não desperdiçar o frontend e o backend existente**, especificar claramente o comportamento esperado, ajustar seletivamente experiência/interface no Lovable e migrar a condução técnica ao repositório da MCM somente depois da exportação controlada.

A existência de RPCs, RLS, dados persistidos, documentos e autenticação não substitui testes de segurança, concordância funcional, validação biométrica nem conciliação de Apdata/SIGOB. Essas frentes permanecem bloqueadas para afirmações de prontidão produtiva.

**Saída desta versão:** direção de produto e UX consolidada, hipóteses classificadas, plano de validação, decisões bloqueadoras, matriz de rastreabilidade, riscos e handoffs. **Próxima entrega documental:** Requisitos do Sistema, em revisão, utilizando o modelo-base atualizado já fornecido.

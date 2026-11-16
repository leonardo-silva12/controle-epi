# Central de EPIs MCM

Aplicação web enxuta para o fluxo de EPI da MCM: solicitação pelo TST, atendimento pelo almoxarifado, retirada, identificação/aceite, periodicidade e auditoria.

## Fluxo operacional

1. O TST abre **Solicitações** e seleciona colaborador, EPI, quantidade e motivo.
2. A Central consulta a periodicidade do EPI conforme a severidade da obra e registra a situação do pedido.
3. O almoxarife recebe a solicitação na mesma fila e inicia a entrega.
4. A solicitação gera uma retirada, o almoxarife valida a identidade por biometria e o recebimento é confirmado eletronicamente, sem assinatura desenhada.
5. Ao concluir a retirada, a solicitação passa para **Concluída** automaticamente.

Uma solicitação pode conter vários EPIs para o mesmo colaborador. Assim, uma única retirada pode concentrar os itens e seguir para um único aceite.

## Perfis

- **SMS**: administração, dashboard, solicitações, auditoria, documentos e biometria. O menu **Retiradas** não é exibido para evitar duplicidade; quando necessário, o SMS acessa a retirada a partir do histórico da própria solicitação.
- **TST**: cria/cancela suas solicitações e acompanha o atendimento.
- **Almoxarife**: recebe solicitações das obras vinculadas, inicia a entrega, executa o fluxo de retirada/aceite e registra posteriormente as contingências realizadas em ficha física.

TSTs e almoxarifes recebem acesso somente às obras vinculadas em **Administração > Acessos**.

## Periodicidade

Cada obra possui severidade de 1 a 5. A matriz de **Administração > Periodicidade** define o intervalo em dias para cada EPI e severidade.

O histórico é calculado por **colaborador + código do EPI**, independentemente de mudança de obra. A severidade da obra da retirada atual define o período aplicável.

Situações exibidas:

- Primeira retirada
- Dentro do prazo
- Antecipada
- Sem regra

## Contingência e offline

### Queda curta de internet

O TST pode montar uma solicitação offline usando o catálogo salvo no dispositivo. Ela permanece somente naquele aparelho até a conexão voltar e então é sincronizada automaticamente.

Uma solicitação offline **não chega ao almoxarifado enquanto não houver comunicação entre os dispositivos**.

### Atendimento imediato sem internet

A primeira tentativa operacional é restabelecer conexão usando outra rede disponível, como 4G/5G. Se a Central voltar a ficar online, o atendimento segue pelo fluxo digital normal; isso não cria um tipo separado de contingência.

Se não houver nenhuma conexão disponível e a entrega não puder esperar, usa-se a **ficha física de liberação de EPI**. O colaborador assina a ficha no momento da entrega e o Almoxarife fica responsável pela guarda do documento.

Quando a conexão retornar, o **Almoxarife** abre **Registrar contingência**, informa a data/hora real da entrega, colaborador, itens, quantidades e motivos e anexa obrigatoriamente a ficha física assinada em PDF, JPG ou PNG (até 10 MB). A Central gera o código `CONT-xxxxxx` automaticamente.

A ficha anexada é a evidência principal da contingência. O arquivo fica em armazenamento privado, vinculado de forma imutável à retirada, com usuário/data de upload e SHA-256. A Central não simula biometria nem exige biometria posterior para concluir esse registro.

A retirada em contingência entra normalmente no histórico de periodicidade, em **Retiradas**, na **Auditoria**, na **Ficha de EPI consolidada** e pode gerar **Comprovante de entrega de EPI**. A data real da entrega e a data de registro no sistema permanecem distintas.

## SIGOB

O SIGOB permanece como sistema-base corporativo. A Central concentra a regra operacional de solicitação, periodicidade e aceite.

Na futura integração da TI, uma movimentação do SIGOB correspondente a uma retirada já criada pela Central deve **vincular/reconciliar o registro existente**, preferencialmente preenchendo `sigob_id`, e não criar uma retirada duplicada.

## Biometria, assinatura e auditoria

O projeto preserva o fluxo já validado de biometria, auditoria, integridade e documentos. Novos recebimentos digitais usam biometria facial + confirmação eletrônica, sem assinatura desenhada; assinaturas históricas permanecem preservadas. A infraestrutura produtiva e a integração definitiva do motor biométrico ficam sob responsabilidade da TI.

## Limpeza aplicada nesta versão

Foram removidas da interface as rotas antigas de:

- Simulação SIGOB;
- Lotes;
- Meus lotes.

Também foram removidos componentes de UI sem uso no código atual. Migrations/tabelas históricas correspondentes foram mantidas no banco para não fazer uma limpeza destrutiva de dados ou do histórico de migrations.

## Migration desta etapa

Aplicar após as migrations anteriores:

`supabase/migrations/20260928110000_solicitacoes_epi_contingencia.sql`

### Fluxo operacional enxuto

- Solicitações = operação TST/almoxarifado.
- Retiradas = histórico de entregas concluídas.
- Auditoria = evidências técnicas e integridade do aceite.

### Ajustes operacionais - 28/09/2026

- Solicitacoes pendentes podem ser editadas pelo TST responsavel antes do inicio do atendimento.
- O almoxarife abre **Ver solicitação**, confere todos os itens e só então decide entre iniciar o atendimento ou informar falta de estoque.
- Falta de estoque não cancela a solicitação: ela fica em `AGUARDANDO_ESTOQUE` até o almoxarifado liberar novamente.
- Nao ha entrega parcial nesta etapa; a retirada e o aceite continuam agrupando todos os itens da solicitacao.
- Evidencias tecnicas do aceite ficam restritas a Auditoria/SMS; TST e almoxarife recebem apenas informacao operacional.

- TST mantém acesso a **Ver retirada** após a conclusão, em formato operacional enxuto e sem dados técnicos de auditoria.
- Novos aceites digitais são confirmados por biometria facial; não há canvas de assinatura.

Migration adicional: `supabase/migrations/20260928190000_recebimento_biometrico_sem_assinatura.sql`.

## Custos de EPI / SIGOB

- O custo financeiro de cada item da retirada e recebido do SIGOB e gravado em `retirada_item_custos`.
- A tabela financeira e separada dos itens operacionais para impedir que TST e Almoxarife consultem valores.
- O SMS consulta custos de todas as obras; o perfil **Gestor - Obra** recebe somente agregações das obras autorizadas. TST e Almoxarife continuam sem acesso financeiro. O backend `service_role` mantém a integração com o SIGOB.
- Solicitacoes, retiradas operacionais, biometria e confirmacao de recebimento nao exibem valores financeiros.
- O Dashboard SMS usa apenas agregacoes protegidas por `obter_dashboard_sms_custos`.
- O custo fica vinculado ao item e a obra da retirada historica; transferencia posterior do colaborador nao move o custo entre obras.

## Offline automático do almoxarife

- Ao iniciar uma entrega, a Central prepara automaticamente os dados necessários para consulta offline naquele dispositivo.
- Ao abrir Solicitações com internet, entregas em atendimento ainda não preparadas também são atualizadas automaticamente.
- O topo mostra apenas um estado discreto: **Offline preparado** ou, em caso de falha, **Offline não preparado · Preparar**.
- O botão manual deixou de ser uma ação permanente e passa a existir somente como contingência quando a preparação automática não estiver completa.
- Sem internet, **Ver offline** abre um modal na própria tela de Solicitações usando apenas o snapshot salvo localmente; não navega para a tela de Retiradas e não consulta o Supabase.
- O modo offline do Almoxarife é somente leitura: biometria, aceite, conclusão e alterações exigem conexão.
- Sem internet, novas solicitações de outro dispositivo não chegam ao almoxarife; para atendimento imediato continua valendo a contingência manual.
## CA dos EPIs e integração SIGOB

- O SIGOB é a fonte oficial do CA e da descrição atual do EPI.
- A Central não possui campo de manutenção manual de CA.
- A integração deve sincronizar `catalogo_epi_sigob` usando credencial de backend/service role, com `codigo_item`, `descricao_item`, `ca`, `ativo` e `sincronizado_em`.
- O TST consulta o catálogo pela função `listar_catalogo_epi_sigob()`. A matriz `epi_periodicidades` continua responsável apenas pelas regras de prazo/severidade.
- Ao criar a solicitação, o CA vigente é copiado para `solicitacao_epi_itens.ca`. Ao iniciar efetivamente a entrega, a Central consulta novamente o espelho sincronizado do SIGOB e congela o CA vigente em `retirada_itens.ca`; mudanças futuras não alteram a retirada histórica.
- O CA histórico segue no snapshot do aceite, preparação offline, Histórico/Detalhe de Retiradas, Dossiê de Evidências, comprovante individual e Ficha de EPI consolidada. A busca do Histórico de Retiradas também aceita o número do CA.
- Registros anteriores a esta migration não recebem CA retroativamente; quando não houver evidência histórica, a interface exibe `Não registrado`/`Não informado`.

Exemplo de sincronização feita pelo backend da integração:

```sql
INSERT INTO public.catalogo_epi_sigob (codigo_item, descricao_item, ca, ativo, sincronizado_em)
VALUES ('22057', 'Luva anticorte', '12345', true, now())
ON CONFLICT (codigo_item) DO UPDATE SET
  descricao_item = EXCLUDED.descricao_item,
  ca = EXCLUDED.ca,
  ativo = EXCLUDED.ativo,
  sincronizado_em = EXCLUDED.sincronizado_em;
```


## Etapa 1 — Apdata, Gestor - Obra e simplificação operacional (02/10/2026)

- Nome visual alterado para **Central de EPIs MCM**.
- Novo perfil **Gestor - Obra**, com menu restrito ao Dashboard e custos somente das obras autorizadas.
- Acesso operacional de TST/Almoxarife continua separado do acesso financeiro do Gestor.
- `profiles.re_apdata` vincula o login da Central ao usuário do Apdata.
- `obras.folha_apdata` vincula cada obra à Folha correspondente do Apdata.
- `usuarios_obras.origem_acesso` diferencia vínculos automáticos (`APDATA`) e exceções adicionais (`MANUAL`).
- A integração da TI usa `sincronizar_acessos_apdata(re, folhas[])`; ela substitui somente os vínculos automáticos e preserva os manuais.
- A fila de Solicitações passa a ter pesquisa por funcionário, R.E., número, EPI, código e CA.
- Para o Almoxarife, **Solicitações** fica apenas como fila operacional; o histórico definitivo continua em **Retiradas**, removendo a duplicidade visual.

Migration desta etapa:

`supabase/migrations/20261002100000_etapa1_apdata_gestor_central_epis.sql`

Detalhes técnicos: `INTEGRACAO-APDATA.md`.


## Etapa 2 — Contingência com ficha física assinada (02/10/2026)

- O registro de contingência saiu do perfil TST e passou a ser exclusivo do **Almoxarife** da obra.
- O registro exige anexo da ficha física assinada em **PDF, JPG ou PNG**, com limite de 10 MB.
- O arquivo é armazenado em bucket privado `contingencias`; seu SHA-256 e metadados ficam congelados em `contingencia_documentos`.
- O documento físico é a evidência de recebimento da contingência; não é criado aceite biométrico fictício e não há obrigação de biometria posterior.
- Contingências novas participam da periodicidade, Histórico de Retiradas, Auditoria, comprovante individual e Ficha de EPI consolidada.
- A emissão documental passou a aceitar tanto retirada com aceite eletrônico válido quanto retirada de contingência com ficha física válida.
- O modelo físico `RG.SMS.016` foi revisado para registrar **Código do EPI, EPI, CA, quantidade, motivo, assinatura do colaborador e responsável pela liberação**.

Migration desta etapa:

`supabase/migrations/20261002130000_etapa2_contingencia_ficha_fisica.sql`

### Etapa 3 — Vale Desconto digital

Solicitações digitais com motivo **Perda** geram automaticamente um Vale Desconto. O Vale acompanha a entrega, registra a ciência do colaborador vinculada à biometria, recebe o custo do SIGOB e é decidido pelo perfil **Gestor - Obra** dentro do Dashboard. Quando não abonado, o Vale é encaminhado ao administrativo responsável pela obra.

Detalhes técnicos e equivalência com o formulário físico: `VALE-DESCONTO.md`.

## Etapa 4 — Encaminhamento administrativo do Vale Desconto (02/10/2026)

- O Apdata passa a fornecer tambem o nome/e-mail do administrativo responsavel pela Folha/obra.
- A Central guarda esse contato somente como espelho tecnico para roteamento; nao existe cadastro operacional paralelo.
- Ao selecionar **Nao abonar**, o Vale cria automaticamente um encaminhamento administrativo auditavel.
- O destinatario, assunto e snapshot do Vale ficam congelados em `vale_desconto_encaminhamentos`.
- Sem contato Apdata, o Vale fica explicitamente como **Sem destinatario no Apdata**; quando o contato for sincronizado depois, o encaminhamento passa a **Pendente de envio**.
- O Dashboard do Gestor/SMS mostra responsavel administrativo, e-mail e estado do encaminhamento.
- A Etapa 4 prepara e audita o encaminhamento; a Etapa 5 realiza o transporte real do e-mail.

Migration desta etapa:

`supabase/migrations/20261002190000_etapa4_administrativo_apdata_vale_email.sql`

## Etapa 5 — PDF e envio real do Vale Desconto (02/10/2026)

- A Edge Function `enviar-vale-desconto` autentica SMS/Gestor e valida acesso à obra.
- O PDF do Vale é gerado a partir do snapshot congelado do encaminhamento, armazenado em bucket privado `vales-desconto` e protegido por SHA-256.
- Ao decidir **Não abonar**, o Dashboard tenta enviar imediatamente o e-mail ao contato administrativo vindo do Apdata.
- O e-mail leva o resumo no corpo e o PDF do Vale como anexo.
- Falha de transporte gera status `ERRO` e libera **Reenviar e-mail**; sucesso gera `ENVIADO`.
- **Visualizar Vale PDF** usa URL assinada temporária; o bucket não é público.
- O envio usa idempotência do provedor para reduzir risco de mensagem duplicada em tentativas repetidas.

Migration desta etapa:

`supabase/migrations/20261002220000_etapa5_email_real_vale_desconto.sql`

### Fluxo de devolução ao TST

O Almoxarife pode devolver uma solicitação digital ainda não atendida quando houver divergência operacional. A solicitação não é apagada nem cancelada: passa para `DEVOLVIDA_TST`, registra motivo/data/usuário e volta ao TST para correção e reenvio. Falta de estoque continua usando o fluxo específico `AGUARDANDO_ESTOQUE`.

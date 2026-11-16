# Solicitações de EPI e contingência

## Migration

Execute no SQL Editor:

`supabase/migrations/20260928110000_solicitacoes_epi_contingencia.sql`

Ela adiciona o perfil `TST`, as solicitações, itens, funções de atendimento, contingência, permissões e vínculo entre solicitação e retirada.

## Configuração inicial

1. Em **Administração > Acessos**, altere o perfil dos usuários que atuarão como TST.
2. Vincule cada TST às obras permitidas.
3. Confirme os vínculos dos almoxarifes.
4. Mantenha severidade e periodicidade já cadastradas.

## Teste mínimo recomendado

### Fluxo digital

1. Entrar como TST.
2. Criar uma solicitação com 1 ou mais EPIs.
3. Entrar como almoxarife da mesma obra.
4. Abrir **Solicitações > Pendentes**, clicar em **Ver solicitação**, conferir todos os itens e então **Iniciar atendimento**.
5. Validar a identidade por biometria e confirmar eletronicamente o recebimento. Não há assinatura desenhada no novo fluxo.
6. Confirmar que a solicitação foi para **Histórico > Concluída**.

### Offline do TST

1. Entrar online como TST pelo menos uma vez para salvar o catálogo local.
2. Ficar offline.
3. Criar uma solicitação.
4. Confirmar que ela aparece como aguardando sincronização neste dispositivo.
5. Voltar a ficar online e confirmar a sincronização.

### Contingência em papel

1. Na falta de internet, tentar primeiro uma conexão alternativa, como 4G/5G. Se houver conexão, seguir o fluxo digital normal.
2. Se não houver conexão e a entrega for imediata, preencher a ficha física de liberação de EPI e colher a assinatura do colaborador.
3. O Almoxarife guarda a ficha assinada. Quando a conexão retornar, entrar como **Almoxarife** e escolher **Registrar contingência**.
4. Informar a data/hora real da entrega, colaborador, itens, quantidades, motivos e observações.
5. Anexar obrigatoriamente a ficha física inteira assinada em PDF, JPG ou PNG (máximo 10 MB). O sistema gera automaticamente o código da contingência (ex.: `CONT-000123`).
6. Confirmar que a retirada entra em Retiradas, periodicidade e Auditoria com evidência **Ficha física assinada**.
7. Em Documentos, confirmar que a contingência pode compor a Ficha de EPI consolidada e gerar Comprovante de entrega individual.

A contingência não cria aceite biométrico fictício e não depende de biometria posterior. A ficha física anexada é a evidência de recebimento.

## Observação para a integração SIGOB

A futura API deve reconciliar movimentações do SIGOB com retiradas já geradas pela Central. O objetivo é evitar duplicidade entre a entrega originada pela solicitação e o registro corporativo do SIGOB.

## Separação final das telas operacionais

A aplicação usa três responsabilidades simples:

- **Solicitações**: operação diária do TST e do almoxarife. Criação, conferência de itens, estoque, atendimento e biometria partem deste fluxo; o Almoxarife também registra aqui a contingência física posteriormente.
- **Retiradas**: histórico somente de entregas concluídas. Não inicia aceite nem atendimento.
- **Auditoria**: evidências técnicas do aceite, incluindo biometria, protocolo, hashes, eventos e assinaturas históricas quando existirem.

### Offline do almoxarife

O preparo offline fica em **Solicitações**. Ao iniciar uma entrega online, a aplicação tenta preparar automaticamente o snapshot local. O almoxarife também pode usar o botão discreto **Preparar offline** para atualizar as entregas já em atendimento.

Sem conexão, Solicitações pode mostrar entregas previamente preparadas apenas para consulta local. O botão **Ver offline** abre os dados em um modal na própria tela, sem navegar para outra rota. O modo offline não registra biometria, aceite ou conclusão. Para entrega imediata, tenta-se primeiro uma rede alternativa (como 4G/5G); persistindo a indisponibilidade, usa-se ficha física assinada e o Almoxarife registra a contingência posteriormente com anexo obrigatório.

## Edicao antes do atendimento

- O TST que criou a solicitacao pode edita-la enquanto ela estiver `PENDENTE` ou `AGUARDANDO_ESTOQUE`.
- O SMS tambem pode editar nesse mesmo periodo.
- A edicao e online e pode alterar colaborador, EPIs, quantidades, motivos e observacoes.
- Ao salvar, a periodicidade e recalculada e, se a solicitacao estava aguardando estoque, ela volta para `PENDENTE` para nova conferencia do almoxarifado.
- Depois que o almoxarife inicia o atendimento (`EM_ATENDIMENTO`), a solicitacao fica bloqueada para edicao.

## Falta de estoque

- O almoxarife primeiro abre **Ver solicitação** e confere todos os itens; só então pode marcar um ou mais EPIs como indisponíveis ou iniciar o atendimento.
- A solicitacao passa para `AGUARDANDO_ESTOQUE` e continua visivel para TST e almoxarife.
- O TST ve quais itens estao sem estoque e pode editar/cancelar a solicitacao enquanto o atendimento ainda nao comecou.
- Quando todos os itens estiverem disponiveis, o almoxarife usa `Estoque disponivel`; a solicitacao volta para `PENDENTE`.
- Nesta versao nao ha entrega parcial. Isso preserva uma solicitacao -> uma retirada -> um aceite.

## Visibilidade de auditoria

- TST mantém **Ver retirada** no histórico, mas recebe apenas um resumo operacional enxuto.
- Almoxarife também vê somente o resumo operacional da entrega concluída.
- Hashes, protocolo, detalhes biométricos, eventos e assinaturas históricas ficam concentrados em SMS -> Auditoria.

## Confirmação do recebimento

No novo fluxo digital, a assinatura desenhada foi removida. Após a biometria facial aprovada, o colaborador confirma o recebimento dos itens apresentados na tela. O backend vincula a validação biométrica, o termo, os itens, data/hora, almoxarife e evidências de integridade ao aceite. Registros antigos com assinatura permanecem preservados na Auditoria.


## Migration adicional

Após as migrations anteriores, aplicar `supabase/migrations/20260928190000_recebimento_biometrico_sem_assinatura.sql`.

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



## Etapa 2 — ficha física como evidência da contingência

Aplicar após as migrations anteriores:

`supabase/migrations/20261002130000_etapa2_contingencia_ficha_fisica.sql`

Regras principais:

- somente Almoxarife ativo e com acesso à obra registra a contingência;
- a ficha física assinada é obrigatória para concluir o registro;
- formatos aceitos: PDF, JPG e PNG, até 10 MB;
- o arquivo fica privado e imutavelmente ligado à retirada, com SHA-256;
- o TST pode consultar o resumo operacional, mas não baixa a imagem da assinatura física;
- SMS e Almoxarife autorizado podem visualizar a ficha anexada;
- a retirada é concluída como `CONTINGENCIA`, sem gerar aceite eletrônico/biométrico;
- a evidência física passa a ser aceita para documentos auditáveis (`DOC_EPI_V2`).

## Etapa 3 — Perda e Vale Desconto

Quando um item de uma solicitação digital recebe o motivo `PERDA`, a Central cria automaticamente um Vale Desconto. O TST não informa valor e a entrega não é bloqueada. No atendimento, o colaborador é informado sobre o Vale e a ciência fica vinculada à biometria do recebimento. O custo entra posteriormente pelo SIGOB e, quando todos os itens têm valor, o Vale fica disponível para decisão do Gestor da Obra no Dashboard.

TST e Almoxarife não visualizam os valores financeiros do Vale. A Gestão pode `ABONAR` ou `NAO_ABONAR`; quando não abonado, a Central encaminha o Vale ao administrativo responsável pela obra.

## Etapa 6 — Devolver ao TST

Aplicar após as migrations anteriores:

`supabase/migrations/20261002233000_etapa6_devolver_ao_tst.sql`

Regras do fluxo:

- o Almoxarife não possui cancelamento genérico da solicitação;
- antes de iniciar o atendimento, ele pode usar **Devolver ao TST**;
- a devolução exige um motivo: solicitação duplicada, EPI divergente, quantidade incorreta, colaborador não compareceu, solicitação indevida ou outro;
- para `Outro`, a observação é obrigatória;
- `Sem estoque` permanece um fluxo separado e não deve ser substituído pela devolução;
- a solicitação passa para `DEVOLVIDA_TST`, sai da fila operacional do Almoxarife e continua visível ao TST/SMS;
- o TST pode **Corrigir e reenviar** ou **Cancelar**;
- ao salvar a correção, a mesma solicitação volta para `PENDENTE`, sem criar um novo número;
- cada devolução/reenvido fica registrada em `solicitacao_epi_eventos`, preservando a rastreabilidade mesmo quando a solicitação é corrigida mais de uma vez;
- depois que a retirada já entrou em `EM_ATENDIMENTO`, a devolução ao TST não é permitida.

# Custos de EPI recebidos do SIGOB

## Regra

O SIGOB continua sendo a fonte do valor financeiro. A Central não forma preço e não exibe custo em telas de TST ou Almoxarife.

Para cada item de retirada, o backend da integração deve gravar um snapshot financeiro em `public.retirada_item_custos`:

- `retirada_item_id`: item da retirada na Central;
- `valor_unitario`: valor unitário recebido do SIGOB;
- `valor_total`: valor total do item na retirada;
- `moeda`: `BRL`;
- `fonte`: `SIGOB`;
- `referencia_sigob`: identificador opcional para rastreabilidade.

O valor deve representar o custo da retirada naquele momento. Alterações futuras de preço no SIGOB não devem reescrever o histórico financeiro de retiradas já concluídas.

## Segurança

- `retirada_item_custos` não possui permissão de leitura para usuários autenticados comuns.
- TST e Almoxarife não conseguem consultar os valores nem por interface nem por consulta direta usando a sessão deles.
- O backend com `service_role` grava/atualiza os snapshots financeiros.
- O perfil técnico `QSMS_ADMIN` (SMS) recebe agregações de todas as obras; o perfil `GESTOR_OBRA` recebe as mesmas agregações somente das obras autorizadas. TST e Almoxarife continuam sem acesso aos valores.

## Dashboard SMS

O dashboard usa os filtros de período e obra e apresenta:

- custo total;
- custo antecipado;
- retiradas antecipadas e percentual;
- retiradas realizadas;
- custo por obra;
- top 10 colaboradores por custo;
- custo por situação de prazo;
- top 10 EPIs por custo total e custo antecipado.

A obra do custo é a obra gravada na retirada. Transferências posteriores do colaborador não alteram o histórico.

## Detalhamento no Dashboard SMS

O Dashboard exibe os valores diretamente nos graficos de custo por obra e por colaborador. O grafico de prazo usa a convencao operacional: antecipado em vermelho, dentro da regra em verde e sem regra em cinza.

O SMS pode clicar em um colaborador do ranking para consultar, no mesmo recorte de periodo/obra, as retiradas que compoem o custo. Essa consulta e feita pela RPC protegida `obter_dashboard_sms_colaborador`; ela nao libera leitura direta da tabela `retirada_item_custos` e continua indisponivel para TST e Almoxarife.

## Comparativo por função

O Dashboard SMS possui um drill-down de comparação entre colaboradores da mesma função e obra. O cálculo usa somente retiradas concluídas dentro do período selecionado e custos recebidos do SIGOB.

Indicadores atuais:
- custo total por colaborador;
- custo antecipado;
- quantidade de retiradas;
- percentual de retiradas antecipadas;
- mediana de custo da função;
- EPIs que explicam a diferença entre dois colaboradores;
- motivos das retiradas antecipadas.

**Custo por mês ativo não é calculado nesta fase.** A tabela `colaboradores` possui apenas a obra/função atual e não contém histórico confiável de início/fim de vínculo em cada obra. Para esse indicador, a integração futura deve fornecer o histórico de movimentação do colaborador na obra (ou pelo menos data de início e fim do vínculo por obra/função).

## Vale Desconto por perda

O Vale Desconto não cria uma segunda fonte de preço. Os valores são copiados de `retirada_item_custos`, depois que o SIGOB informar o custo da retirada. O trigger `trg_atualizar_valor_vale_desconto` atualiza os itens do Vale e libera a decisão do Gestor somente quando todos os itens de perda possuem valor.

A exposição financeira continua restrita ao Dashboard de SMS/Gestor. TST e Almoxarife recebem apenas o status operacional do Vale, sem valores.

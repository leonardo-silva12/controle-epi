# Vale Desconto digital — Central de EPIs MCM

## Objetivo

Digitalizar o processo atualmente representado pelo formulário `RG.COE.ALM.028 Vale Desconto.xlsx` quando uma reposição de EPI é solicitada por **PERDA**.

A Central registra o Vale, a ciência do colaborador, a decisão da Gestão da Obra e o encaminhamento ao administrativo quando o custo não é abonado. O fluxo da Central termina no encaminhamento confirmado do documento.

## Fluxo

1. O TST cria a solicitação de EPI e seleciona o motivo **Perda**.
2. A Central cria automaticamente um Vale Desconto `VD-000000` com os itens de perda.
3. O Almoxarife atende a solicitação normalmente. A entrega do EPI não é bloqueada pelo Vale.
4. Antes de concluir o recebimento, o colaborador é informado sobre o Vale. A ciência fica vinculada à biometria da entrega em registro separado do Vale.
5. O valor não é digitado por TST ou Almoxarife. Quando o custo da retirada chega do SIGOB, a Central preenche os itens do Vale.
6. O Gestor da Obra vê a pendência no próprio Dashboard e decide **Abonar** ou **Não abonar**.
7. A decisão, usuário, data/hora e observação ficam preservados no histórico do Vale.
8. Quando a decisão é **Não abonar**, a Central identifica o administrativo da obra via Apdata, gera o PDF e envia o Vale por e-mail.

## Equivalência com o formulário físico

- Funcionário: colaborador da solicitação.
- Função: snapshot da função no momento em que o Vale foi criado.
- Obra: snapshot da obra no momento em que o Vale foi criado.
- Chapa nº: ainda não existe como dado separado na Central; fica como `Não informado` até existir uma fonte oficial.
- R.E.: R.E. do colaborador.
- Local: apresentado como `Almoxarifado da obra` no fluxo atual.
- Quantidade / Material: itens da solicitação com motivo Perda.
- CA: snapshot recebido do SIGOB.
- Valor: snapshot financeiro recebido do SIGOB após a retirada; não é digitado manualmente.
- Almoxarife: usuário que iniciou a entrega.
- Colaborador: ciência vinculada à biometria do recebimento.
- Abonar / Gestão da Obra: decisão registrada pelo perfil `GESTOR_OBRA`.

## Segurança de acesso

- TST e Almoxarife podem ver somente que existe um Vale e o seu estado operacional; não recebem valores financeiros.
- Gestor da Obra acessa os Vales somente das obras autorizadas no Dashboard.
- SMS pode consultar os Vales para suporte/auditoria, sem assumir a decisão do Gestor.
- As tabelas financeiras do Vale não têm `SELECT` direto para usuários autenticados; a leitura ocorre pelas RPCs protegidas.

## Status

- `AGUARDANDO_ENTREGA`
- `AGUARDANDO_CIENCIA`
- `AGUARDANDO_VALOR`
- `AGUARDANDO_DECISAO`
- `ABONADO`
- `NAO_ABONADO`
- `CANCELADO`

## Integração com SIGOB

Os custos continuam seguindo a regra da Central: o custo é associado à **retirada efetivamente realizada**, não à solicitação. Quando `retirada_item_custos` for alimentada pelo SIGOB, trigger interno atualiza automaticamente o item correspondente do Vale Desconto.

## Encaminhamento ao Administrativo apos Nao abonar

Quando o Gestor da Obra decide **Nao abonar**, a Central prepara automaticamente o encaminhamento administrativo do Vale.

O destinatario vem da Folha/obra no Apdata e e congelado no encaminhamento, juntamente com um snapshot do Vale, dos itens, dos valores, da ciencia do colaborador e da decisao da Gestao. Esse encaminhamento encerra o fluxo da Central de EPIs para o Vale nao abonado.

Status do encaminhamento:

- `PENDENTE_ENVIO`: destinatario do Apdata localizado e Vale pronto para envio;
- `ENVIADO`: o provedor confirmou o envio;
- `ERRO`: houve falha de transporte e o registro preserva a mensagem para reprocessamento;
- `SEM_DESTINATARIO`: a obra ainda nao possui e-mail administrativo sincronizado pelo Apdata.

Na Etapa 5, a Edge Function `enviar-vale-desconto` gera o PDF privado, envia o e-mail com o PDF anexado e registra provider/message id, data/hora e eventual erro. O PDF exato enviado fica preservado no bucket privado `vales-desconto` com SHA-256.

A tabela `vale_desconto_encaminhamentos` nao fica exposta por SELECT direto aos perfis da aplicacao; o Dashboard mostra apenas os dados necessarios por RPC protegida.

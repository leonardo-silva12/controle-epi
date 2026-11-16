# Controle de retiradas por periodicidade

A Central aplica sua própria regra de periodicidade, independentemente da origem da retirada.

## Regra

- **Obra**: severidade de 1 a 5.
- **EPI**: período em dias para cada severidade.
- **Histórico**: comparação por colaborador + código do EPI.
- **Obra atual**: determina qual período da matriz é aplicado.

Toda retirada válida entra no histórico, inclusive:

- solicitação digital;
- movimentação futura vinda do SIGOB;
- contingência manual registrada posteriormente pelo Almoxarife, com ficha física assinada anexada.

A origem não altera o cálculo. Na contingência, a data usada é a data/hora real da entrega informada pelo Almoxarife, e não a data posterior em que a ficha foi lançada no sistema.

## Situações

- `PRIMEIRA_RETIRADA`
- `DENTRO_PRAZO`
- `ANTECIPADA`
- `SEM_REGRA`

A retirada antecipada é sinalizada, mas não bloqueada automaticamente. A avaliação e o motivo ficam registrados no fluxo da solicitação.

## Onde aparece

- **Administração > Obras**: severidade.
- **Administração > Periodicidade**: matriz dos EPIs.
- **Solicitações**: situação do prazo no momento da solicitação.
- **Retiradas**: resumo do prazo.
- **Detalhe da retirada**: resultado por item e data permitida quando antecipada.

Não foram adicionados dashboards específicos de periodicidade para manter a aplicação simples.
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



## Evidência das retiradas em contingência

A partir da Etapa 2, uma nova contingência somente é concluída quando o Almoxarife anexa a ficha física assinada. O anexo fica vinculado à retirada em `contingencia_documentos`, com hash SHA-256 e metadados de upload. Essa evidência não altera o cálculo de periodicidade, mas permite que a retirada participe da Auditoria, do comprovante individual e da Ficha de EPI consolidada sem simular biometria.

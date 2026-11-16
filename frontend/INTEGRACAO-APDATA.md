# Integração Apdata — acessos por Folha

## Objetivo

A Folha atual do usuário no Apdata passa a ser a fonte para liberar automaticamente sua obra na Central de EPIs MCM.

A Central mantém dois tipos de vínculo em `usuarios_obras`:

- `APDATA`: vínculo automático recebido da integração;
- `MANUAL`: exceção/adicional configurado pelo SMS, por exemplo apoio temporário em outra obra.

A sincronização do Apdata substitui somente os vínculos `APDATA`. Os vínculos `MANUAL` não são apagados.

## Mapeamentos necessários

Em **Administração > Obras**, preencher `Folha no Apdata` para cada obra.

Em **Administração > Acessos**, preencher `R.E. Apdata` para os usuários que serão sincronizados.

## Função para a integração da TI

A função abaixo é executável somente com `service_role`:

```sql
select public.sincronizar_acessos_apdata(
  '12345',
  array['MEN - Ball-Cabo-PE']
);
```

O primeiro parâmetro é o R.E./identificador do usuário no Apdata. O segundo é a lista de Folhas atuais retornadas pelo Apdata.

A função:

1. localiza o usuário por `profiles.re_apdata`;
2. remove apenas os vínculos antigos de origem `APDATA`;
3. mapeia as Folhas para `obras.folha_apdata`;
4. cria os vínculos automáticos atuais;
5. preserva acessos `MANUAL`;
6. retorna eventuais Folhas ainda não mapeadas.

## Perfis

A mesma estrutura pode sincronizar TST, Almoxarife e Gestor - Obra. O perfil funcional continua sendo definido na Central; o Apdata define a obra/Folha autorizada.

O Gestor - Obra não recebe acesso às tabelas operacionais. Ele consulta apenas agregações financeiras protegidas do Dashboard para as obras autorizadas.

## Contato administrativo da obra para Vale Desconto

O Apdata tambem passa a ser a fonte do contato administrativo responsavel pela Folha/obra. A Central guarda somente um espelho tecnico em `obras` para roteamento do Vale Desconto:

- `administrativo_nome_apdata`
- `administrativo_email_apdata`
- `administrativo_apdata_sync_em`

A integracao da TI chama, com `service_role`:

```sql
select public.sincronizar_administrativo_apdata(
  'MEN - Ball-Cabo-PE',
  'Administrativo Ball',
  'administrativo@empresa.com.br'
);
```

Quando um Vale e decidido como **Nao abonar**, a Central congela o destinatario atual do Apdata em `vale_desconto_encaminhamentos`. Se o contato ainda nao estiver sincronizado, o encaminhamento fica como `SEM_DESTINATARIO`; uma sincronizacao posterior do Apdata atualiza automaticamente esse Vale para `PENDENTE_ENVIO`, desde que o e-mail ainda nao tenha sido enviado.

Um encaminhamento ja marcado como `ENVIADO` nao troca de destinatario retroativamente caso o Apdata mude depois.

## Foto do colaborador e cadastro biométrico

Para produção, a foto já existente no Apdata deve ser tratada como **fonte principal para provisionamento biométrico**, quando a instalação/licença da MCM disponibilizar a imagem por API, serviço, banco ou repositório autorizado.

Fluxo-alvo:

1. a TI identifica o colaborador pelo R.E. do Apdata;
2. se houver foto válida, envia a imagem diretamente ao motor/provedor biométrico para criação/atualização da referência facial;
3. a Central recebe somente o identificador técnico/status da referência, sem precisar armazenar nem expor a foto original no frontend;
4. a origem deve ser registrada como `APDATA` para auditoria;
5. se a foto estiver ausente, inadequada ou a integração estiver indisponível, o **Almoxarife continua podendo cadastrar a referência presencialmente** durante o atendimento;
6. o fallback local não pode ser removido pela integração com o Apdata, para que a entrega de EPI nunca fique travada apenas por falta de foto no sistema de origem.

O cadastro presencial do Almoxarife deve registrar origem `LOCAL_ALMOXARIFE` (ou equivalente no provedor definitivo). A TI pode substituir o piloto em memória por um provedor persistente, mantendo as mesmas duas origens lógicas.

A Central não deve usar a foto do Apdata como imagem de perfil nem disponibilizá-la para TST/Almoxarife. O objetivo da foto é exclusivamente provisionar a referência biométrica no serviço autorizado.


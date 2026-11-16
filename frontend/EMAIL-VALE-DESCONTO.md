# Envio real do Vale Desconto — Etapa 5

## Fluxo

1. O Gestor da Obra decide **Não abonar**.
2. `decidir_vale_desconto` congela a decisão e prepara o encaminhamento com o contato administrativo espelhado do Apdata.
3. O Dashboard chama a Edge Function `enviar-vale-desconto`.
4. A função gera o PDF do Vale a partir do snapshot congelado, salva em bucket privado `vales-desconto` e calcula SHA-256.
5. O PDF é enviado como anexo pelo provedor transacional.
6. Sucesso altera o encaminhamento para `ENVIADO`; falha altera para `ERRO` e mantém a mensagem para reenvio.

O fluxo da Central de EPIs termina no encaminhamento confirmado ao administrativo.

## Provedor da versão v20

A implementação usa a API HTTP da **Resend**. As credenciais ficam somente nos segredos da Edge Function.

Segredos obrigatórios:

- `RESEND_API_KEY`: chave privada da Resend.
- `VALE_EMAIL_FROM`: remetente autorizado, por exemplo `Central de EPIs MCM <epis@empresa.com.br>`.

Segredo opcional:

- `VALE_EMAIL_REPLY_TO`: endereço para respostas administrativas.

Nunca colocar essas chaves no `.env` público do Vite ou no frontend.

## Produção

Para produção, o domínio usado em `VALE_EMAIL_FROM` deve estar autorizado no provedor de e-mail. O destinatário continua vindo exclusivamente do Apdata; não existe cadastro manual paralelo no fluxo operacional da Central.

## Teste

Depois de configurar os segredos e fazer deploy da função, use um Vale novo ou um encaminhamento de teste em `PENDENTE_ENVIO`/`ERRO`. O botão **Enviar e-mail** / **Reenviar e-mail** chama a mesma função usada pelo envio automático após a decisão do Gestor.

O botão **Visualizar Vale PDF** gera uma URL assinada válida por 5 minutos para o PDF armazenado em bucket privado.

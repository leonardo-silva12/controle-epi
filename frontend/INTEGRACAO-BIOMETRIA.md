# Etapa 8 - biometria local integrada

Esta versão conecta a Central de EPIs ao piloto biométrico local sem colocar a lógica de reconhecimento facial dentro do frontend.

## Fluxo

1. O almoxarife abre a retirada na Central.
2. A Central captura um frame pela câmera do navegador.
3. O frame é enviado somente ao serviço local em `127.0.0.1:8765`.
4. O serviço executa qualidade, antifraude e comparação SFace em memória.
5. O serviço descarta a imagem e retorna apenas o resultado técnico assinado por HMAC.
6. A Edge Function `biometria-real` valida a assinatura, a sessão, a obra, o RE, o participante e a retirada.
7. O backend registra a tentativa em `biometria_verificacoes`; o trigger existente sela o registro com HMAC de auditoria.
8. O aceite posterior considera a tentativa biométrica mais recente. Somente se ela estiver aprovada é criado o vínculo biométrico; uma tentativa posterior reprovada/inconclusiva impede o reaproveitamento de uma aprovação antiga.

## Implantação do piloto

1. Aplicar a migration `20260925103000_etapa8_integracao_biometria_local.sql`.
2. Publicar a função `supabase/functions/biometria-real`.
3. No primeiro início do pacote biométrico v0.3, copiar o segredo criado em `%USERPROFILE%\\MCM-Biometria\\segredo-integracao.txt`.
4. Cadastrar esse mesmo valor no backend como `MCM_BIOMETRIA_HMAC_SECRET`.
5. Iniciar `INICIAR_INTEGRACAO.cmd` na estação.
6. No painel **Biometria facial**, selecionar **Usar piloto local integrado** e incluir os colaboradores de teste.
7. Abrir uma retirada como almoxarife e executar **Validar identidade**.

## Limites deliberados

- O provedor `MCM_LOCAL_PILOTO` nunca é configurado como obrigatório para concluir o aceite.
- `exigir_prova_vida` fica `false`: o antifraude local é experimental e não é rotulado como prova de vida certificada.
- A referência facial fica apenas em memória. Reiniciar o serviço exige novo cadastro de referência.
- Nenhuma imagem facial é persistida pela Central ou pelo serviço Python.
- A API local escuta somente em loopback. Para produção, a TI deve hospedar o motor atrás de HTTPS/reverse proxy e adotar credenciais gerenciadas por estação/provedor.

## Origem/CORS

O serviço Python aceita por padrão apenas origens locais. Se a Central for aberta por outro endereço durante o piloto, definir `MCM_BIOMETRIA_ORIGENS` antes de iniciar o serviço, por exemplo:

```powershell
$env:MCM_BIOMETRIA_ORIGENS="https://preview-da-central.exemplo,http://localhost:5173"
```

A URL do serviço usada pelo frontend pode ser alterada com `VITE_BIOMETRIA_LOCAL_URL`.


## Confirmação de recebimento sem assinatura desenhada

Após a validação biométrica real aprovada, a Central libera **Confirmar recebimento e concluir**. O backend exige uma verificação biométrica atual e aprovada para registrar novos aceites digitais. O arquivo de assinatura deixa de ser criado para esses registros; aceites históricos com assinatura permanecem preservados e auditáveis.

## Arquitetura de produção com Apdata + fallback local

A arquitetura definitiva deve preservar dois caminhos de cadastro biométrico:

- **Principal — Apdata:** quando existir foto válida no cadastro do colaborador, a TI usa essa imagem para provisionar/atualizar a referência no motor biométrico. A Central registra apenas a origem e os identificadores técnicos necessários.
- **Contingência — Almoxarife:** quando não houver foto no Apdata, a foto não tiver qualidade suficiente ou a integração estiver indisponível, o Almoxarife realiza o cadastro presencial no próprio fluxo da retirada.

O caminho local é obrigatório como fallback e não deve ser eliminado após a integração com o Apdata. Assim, ausência de foto no sistema de origem nunca bloqueia a entrega de EPI.

No provedor definitivo, recomenda-se registrar no cadastro biométrico pelo menos: `colaborador_id`, `origem` (`APDATA` ou `LOCAL_ALMOXARIFE`), `status`, `provider_subject_id`, `habilitado_em` e `atualizado_em`. A foto original do Apdata não precisa ser persistida pela Central.


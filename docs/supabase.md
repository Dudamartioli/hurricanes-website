# Integração Supabase — Hurricanes

## Pré-requisitos

- Node.js 20.6+ (recomendado Node 22 LTS), projeto Supabase, bucket privado `hurricanes-media`, sem políticas públicas.
- Tabela `public.hurricanes_site_state`: `id text primary key`, `state jsonb not null`, `updated_at timestamptz not null default now()`. RLS habilitado, sem acesso para `anon` e `authenticated`, com SELECT/INSERT/UPDATE/DELETE para `service_role`. API de dados habilitada.
- O servidor usa a chave `sb_secret_...` exclusivamente pelo cabeçalho `apikey`, nunca no frontend. Não compartilhe `.env`, chaves, pasta data ou backups.

## Migração inicial

Pare o servidor. Mantenha o `.env` existente e as configurações ADMIN_EMAIL, ADMIN_PASSWORD, PORT e demais valores. Confira que `STORAGE_MODE=local` e as três variáveis SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e SUPABASE_BUCKET estão preenchidas. Não substitua o `.env` pelo exemplo.

```powershell
npm run backup
npm test
npm run migrate:supabase
```

O comando migra a versão publicada e o rascunho locais para uma linha `id=site`. As imagens da galeria são copiadas para `gallery/`, outras mídias para `assets/`, no bucket privado. Os registros da tabela guardam referências; os demais campos são recuperados no mesmo formato que o frontend já usa. Os objetos são identificados por hash, e uma migração com linha já existente é recusada. Em caso de falha antes da inserção da linha, é possível repetir a migração; objetos enviados parcialmente podem permanecer no bucket. Mantenha a cópia local.

Somente depois de receber a mensagem de migração concluída, ajuste o `.env` para `STORAGE_MODE=supabase` e execute `npm start`. Verifique a versão publicada, o rascunho e uma foto de teste antes de publicar. O modo nuvem não inicializa com dados vazios se a conexão falhar ou a linha estiver ausente. O modo local permanece disponível, mas não sincroniza as alterações da nuvem automaticamente.

## Backup

Com as alterações administrativas interrompidas, execute `npm run backup` no modo correspondente. No modo Supabase, o comando baixa um retrato da linha e as fotos referenciadas por ambas as versões para o formato local. Proteja o backup; ele inclui imagens ainda não publicadas. Não inclui as credenciais nem arquivos órfãos.

## Produção (etapa posterior)

Use uma única instância Node com `npm run start:production`, `STORAGE_MODE=supabase`, `NODE_ENV=production`, `PUBLIC_ORIGIN=https://endereco-oficial`, ADMIN_EMAIL, ADMIN_PASSWORD e as três variáveis do Supabase. A porta é fornecida pela hospedagem. Não é necessário disco persistente no Render nesse modo. Não execute a migração a cada deploy. A aplicação carrega o estado em memória no início e salva as alterações em fila; múltiplas instâncias simultâneas não são suportadas. As sessões ficam em memória e expiram quando o servidor reinicia. Não há limpeza automática de objetos órfãos; monitore espaço e tráfego e faça backups externos periódicos. O modo nuvem foi testado com API simulada, não com credenciais reais.

# Backup da Hurricanes (Vercel + Supabase)

## Criar uma cópia dos dados oficiais

No computador, abra o projeto atualizado no VS Code. Confira **localmente** no `.env` se `STORAGE_MODE=supabase`, se as configurações do Supabase são as oficiais e se `SUPABASE_STATE_ID=site` (ou ausente, pois `site` é o padrão). Variáveis do terminal podem prevalecer sobre o `.env`. Não mostre as credenciais. Evite editar o conteúdo durante o backup e não inicie o servidor local.

```powershell
npm run backup
```

O script apenas lê o Supabase. Confira que o resultado menciona `estado site` e `Backup criado em:`. Um resultado com `site-vercel-test` corresponde à cópia de testes, não à produção. A pasta resultante fica em `backups/hurricanes-<data-hora>`, ou na pasta de destino escolhida com `npm run backup -- "D:\Backups\Hurricanes"` (use um caminho real do seu computador).

## Conteúdo

- `data/site.json`: rascunho e publicação, textos, agenda, temas, configurações, enquadramentos e referências de galeria; logos, texturas, patrocinadores e imagens de compartilhamento materializados como imagens embutidas, compatíveis com o formato local.
- `data/gallery/`: arquivos de galeria referenciados pelos dois estados.
- `data/assets/`: cópias separadas dos outros arquivos de mídia presentes nos estados, inclusive imagens embutidas no JSON. A pasta pode não existir quando não houver esses arquivos.
- `manifest.json`: identificador do estado, data, versão lida e tamanho/hash SHA-256 de cada arquivo.

Cada mídia distinta é copiada uma vez por categoria. O backup valida os hashes e as referências; se faltar uma mídia ou houver falha, cancela e remove a cópia incompleta. O script não exporta arquivos órfãos do bucket, tabelas de sessões e tentativas de login, chaves, código-fonte ou configuração da infraestrutura. O backup local antigo continua disponível quando `STORAGE_MODE=local`, mas sem o manifesto de nuvem.

## Verificar uma cópia depois (offline)

```powershell
node scripts/backup.mjs --verify "backups/hurricanes-<data-hora>"
```

Substitua o caminho pelo nome real. A verificação confere os arquivos com o manifesto e as referências do JSON. Não é uma assinatura criptográfica contra adulteração deliberada.

## Guardar e recuperar

Copie a pasta inteira para outro local privado e protegido, fora do repositório (por exemplo, um armazenamento externo pessoal). O backup contém inclusive rascunhos e imagens privadas: não compartilhe publicamente. Mantenha mais de uma cópia, especialmente após mudanças importantes. `backups/` e `data/` já estão no `.gitignore`.

Para testar recuperação, use uma cópia separada do projeto, com seu próprio `.env` local e `STORAGE_MODE=local`, `NODE_ENV=development`, sem `HURRICANES_SERVERLESS` ou `VERCEL`, e com `DATA_DIR` apontando para uma cópia da pasta `data` do backup. O JSON já inclui os ativos embutidos e a galeria está no diretório correspondente. Não substitua o estado de produção apenas para testar. Se for necessário restaurar na nuvem, valide primeiro essa recuperação local e use um estado separado para uma migração controlada; o script `migrate:supabase` recusa sobrescrever um estado existente. As sessões administrativas não são restauradas (faça login novamente). A infraestrutura e o código no GitHub são mantidos separadamente.

## Testes

`npm test` inclui os cinco testes específicos do backup, com armazenamento simulado. O backup real precisa ser executado pelo administrador no computador; nenhuma credencial real é necessária para os testes.

# Hurricanes — teste de implantação na Vercel

Esta atualização mantém a entrada `backend/server.mjs` para o Render e acrescenta `api/handler.mjs` para Vercel. Não é uma conversão para PHP.

## 1. Aplicar a atualização

Extraia o ZIP de atualização na raiz do projeto original, junto de `package.json`. Substitua apenas os arquivos presentes no ZIP. Faça um backup antes, fora do repositório. Execute `npm test`. Não publique `.env`, `.git`, dados locais ou backups. O ZIP contém somente arquivos alterados/novos.

## 2. Preparar o teste isolado no Supabase

No painel do mesmo projeto Supabase, execute o conteúdo de `docs/vercel-setup.sql` no SQL Editor. A transação cria uma cópia do estado sob o ID `site-vercel-test` (sem sobrescrever uma cópia existente), duas tabelas privadas e quatro funções para sessões e limitação de tentativas. Não altera a linha `site` nem o bucket original. Não execute `npm run migrate:supabase` novamente. O teste compartilha os arquivos imutáveis por hash do bucket privado; mídias novas são adicionadas sem excluir as existentes.

## 3. GitHub e Render

Antes de enviar as mudanças para `main`, faça uma cópia dos dados e desative temporariamente Auto-Deploy no serviço Render se quiser manter o deploy atual exatamente como está. As rotas locais/Render continuam suportadas e os testes existentes foram preservados. Depois, confira `git status` e `git diff`; não adicione segredos. Envie somente os arquivos da atualização para o repositório original. Não apague o serviço Render.

## 4. Vercel

Use Hobby, diretório raiz `./`, nome de projeto escolhido no painel. A configuração usa uma função Node (não um servidor que escuta uma porta) e inclui `frontend/**` no bundle. O `vercel.json` define o preset genérico (`framework: null`, normalmente Other); mantenha configurações de build padrão, sem `npm start` como comando de build. Defina as variáveis privadas no painel, exclusivamente para o teste:

| Nome | Valor |
| --- | --- |
| HURRICANES_SERVERLESS | 1 |
| NODE_ENV | production (quando não for fornecido automaticamente) |
| ADMIN_EMAIL | e-mail administrativo |
| ADMIN_PASSWORD | senha administrativa forte, de preferência distinta da produção |
| STORAGE_MODE | supabase |
| SUPABASE_URL | URL do projeto Supabase existente |
| SUPABASE_SERVICE_ROLE_KEY | chave privada sb_secret_... (somente servidor) |
| SUPABASE_BUCKET | hurricanes-media |
| SUPABASE_STATE_ID | site-vercel-test |
| SESSION_SECRET | chave nova, aleatória, 32 bytes em base64url |
| PUBLIC_ORIGIN | URL HTTPS exata do projeto Vercel, sem caminho |

Gere `SESSION_SECRET` localmente no PowerShell, com Node instalado:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Não compartilhe a chave nem a senha. Se o domínio final ainda não estiver disponível, use a URL pretendida e corrija a variável após o primeiro deploy antes de testar login. Não defina PORT. Não exponha a chave Supabase em variáveis públicas.

## 5. Verificar a implantação

- Conferir logs e abrir o endereço HTTPS da Vercel.
- Comparar o primeiro acesso (após inatividade) e os acessos seguintes com o Render.
- Entrar, atualizar a página, testar o acesso em outra aba e sair.
- Confirmar que as fotos, logos, texturas e patrocinadores existentes aparecem.
- Carregar uma foto de teste e um logo de teste. Salvar rascunho, abrir prévia, publicar e descartar; conferir que o Render não mudou.
- Testar agenda, compartilhamento e navegação mobile.
- Testar URL privada sem login; deve retornar 401/404 conforme a rota.
- Realizar redeploy e verificar a persistência.
- Conferir condições de uso, cotas e custo do plano Hobby, incluindo a presença de patrocinadores no site de turma.

A suíte local testa os fluxos com Supabase simulado. A execução do SQL, o roteamento real da Vercel, as cotas, a velocidade e o funcionamento no Supabase real ainda precisam ser validados. O envio separado de imagens reduz o tamanho das requisições; uma quantidade excepcionalmente grande de conteúdo textual ou referências ainda pode ultrapassar os limites da plataforma.

## 6. Troca oficial (só depois dos testes)

Não copie a linha de teste sobre o site real. Faça backup atualizado e decida a mudança com a turma. Se a Vercel for aprovada, altere `SUPABASE_STATE_ID` para `site` e use somente um painel administrativo para escrever no estado de produção. Durante a transição, não faça edições simultâneas no Render e na Vercel: a versão do Render mantém cache em memória. A Vercel lê o estado fresco e protege contra gravações simultâneas por versão, mas não implementa edição colaborativa de rascunhos. Confirme o site, depois atualize o link oficial. Mantenha o Render como fallback até concluir a verificação; se voltar a usá-lo, reinicie para recarregar o estado do Supabase.

# Hurricanes — site da turma

Site público responsivo e CMS de administração individual. Node.js 20+ sem dependências externas, HTML, CSS e JavaScript. O Node usa HTTP nativo para facilitar a execução local sem instalação de pacotes.

## Executar no Windows (PowerShell)

1. Abra a pasta `hurricanes` no VS Code.
2. No terminal, confirme `node -v` (20 ou superior).
3. Copie `.env.example` para `.env`: `Copy-Item .env.example .env`.
4. Edite `.env` com seu e-mail e uma senha forte exclusiva (mínimo 12 caracteres). Não envie esse arquivo ao GitHub.
5. Rode `npm start`.
6. Site: http://localhost:3000 — painel: http://localhost:3000/admin.

O arquivo `data/site.json` é criado automaticamente. Não é preciso Live Server nem PostgreSQL. Salve cópias do diretório de dados para preservar as alterações.

## O que está incluído
- Site sem login, fundo contínuo com iluminação e textura, layout adaptável ao celular.
- Login de um único administrador, sem cadastro público, sessão por cookie HttpOnly, SameSite, Secure em produção, senha comparada com scrypt e limitação de tentativas.
- Temas de exemplo: 2025 aviação e 2026 Black Widows. O conteúdo é compartilhado entre temas; o histórico visual é preservado.
- Ajuste de cores, fontes, texturas, imagem de fundo, logo, transparência e intensidade da iluminação.
- Edição de textos, seções, botões, visibilidade, ordem, prévia, rascunho e publicação.
- Os textos foram adaptados dos prints para apresentar a gincana de 2026 como histórico. Antes de publicar, confirme datas, nomes, informações e links oficiais. Links ausentes não são exibidos. Não há foto da turma incluída; use apenas material autorizado.

## Publicação na internet
Esta versão utiliza um processo Node contínuo e um arquivo JSON gravável. **Não publique esta versão diretamente no GitHub Pages ou Vercel**: eles não oferecem o modelo de armazenamento persistente usado aqui. Para publicar, escolha um serviço que suporte Node e disco persistente, HTTPS, variáveis de ambiente e domínio personalizado, ou migre a persistência para PostgreSQL e adapte a aplicação ao serviço escolhido. Disponibilidade, custo e endereço ainda não foram verificados. Em produção, defina `NODE_ENV=production`, `PUBLIC_ORIGIN=https://endereco-real` (sem barra final), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT` conforme o serviço e `DATA_DIR` apontando para o disco persistente. Use uma única instância, pois as sessões e limites de login ficam em memória; reinícios encerram sessões. Revise segurança, backups, limites de recursos e configuração do proxy antes de exposição pública. Não há recuperação de senha por e-mail; altere a variável de ambiente e reinicie o processo. 

## Testes
`npm test` executa testes HTTP locais com armazenamento temporário e verifica proteção, autenticação, rascunho, publicação e logout. Teste também a aparência no celular e o upload de imagens no navegador.

## Estrutura de pastas

- `frontend/`: páginas HTML, `css/` e `scripts/` separados.
- `backend/server.mjs`: inicialização do servidor HTTP e encaminhamento das requisições.
- `backend/routes/`: mapeamento de URLs para controllers e arquivos do frontend.
- `backend/controllers/`: lógica das requisições de autenticação e conteúdo.
- `backend/services/`: sessões, autenticação e persistência do conteúdo.
- `backend/middlewares/`: verificações de segurança, origem e acesso administrativo.
- `backend/config/`: configuração de ambiente.
- `backend/utils/`: leitura de JSON e validação de dados.
- `backend/data/initial.mjs`: dados iniciais de exemplo, versionados.
- `data/`: armazenamento local gerado em execução, não versionado.
- `test/`: testes automatizados.

O Node utiliza HTTP nativo, sem Express nesta versão. Não há script SQL porque a persistência atual é JSON.

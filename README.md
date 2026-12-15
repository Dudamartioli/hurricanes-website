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

### Texturas decorativas personalizadas

Em Identidade visual, abra **Gerenciar texturas decorativas**. Cadastre um nome e uma imagem PNG, JPG ou WebP de até 250 KB (PNG transparente recomendado), ajuste o tamanho e a opacidade e escolha **Usar neste tema**. As opções originais continuam disponíveis. É possível cadastrar até oito texturas personalizadas; elas permanecem na biblioteca mesmo quando deixam de ser utilizadas. Salve ou publique como nas outras áreas. O limite geral de 40 MB por requisição continua vigente.

### Biblioteca de texturas
Em Identidade visual, selecione uma linha da tabela para abrir uma única prévia grande. Os padrões originais (teias e linhas de aviação) e a opção sem textura são somente leitura. Use Nova textura, preencha nome e imagem, ajuste tamanho e opacidade e confirme o cadastro. A textura fica na biblioteca mesmo quando não é utilizada; não há exclusão. Salve o rascunho para persistir as alterações e publique quando desejar.

### Descartar rascunho

Na administração, clique em **Descartar rascunho** e confirme para restaurar os conteúdos e temas publicados, sem modificar o site público. Novas texturas já salvas na biblioteca são preservadas; edições de texturas publicadas são revertidas. Alterações locais não salvas são descartadas.

### Patrocinadores e Instagram

Em **Apresentação**, informe o endereço oficial do Instagram para habilitar o botão no topo. Em **Patrocinadores**, ajuste título, convite, texto e URL HTTPS do WhatsApp da turma. Cadastre até 12 logos PNG, JPG ou WebP de até 150 KB, com nome da empresa, e reorganize a lista. O bloco ocupa toda a largura após as seções e a galeria. Links não configurados não aparecem. As alterações seguem o fluxo de rascunho, publicação e descarte. O limite geral de 40 MB por requisição continua vigente. Utilize apenas logos autorizadas e contatos oficiais.

### Galeria histórica por ano e dia

Em **Galeria de fotos**, selecione 2025, 2026, 2027 ou 2028 e, opcionalmente, o dia: Filantrópica, Recreativa, Esportiva ou Cultural. Para aulas, medalhas e outras memórias, deixe a categoria Outros momentos (dia vazio). Os filtros públicos e administrativos combinam ano e categoria, sem depender do tema visual ativo. A ordem é cronológica por ano e por dia da gincana; dentro da mesma categoria é possível reorganizar as imagens. Fotos sem dia aparecem em Outros momentos e em Todos os momentos. Fotos antigas sem ano continuam disponíveis em Todos os anos e podem ser classificadas no painel. As alterações seguem o rascunho, a publicação e o descarte. Limite de 32 fotos no total, de até 500 KB cada, e 40 MB por requisição completa; o armazenamento em JSON ainda é provisório.

### Enquadramento das fotos
Os visitantes veem apenas os anos com fotos na versão publicada. No painel, os quatro anos continuam disponíveis. Cada foto possui zoom de 100% a 300%, posição horizontal e vertical de 0% a 100% e botão de restaurar o enquadramento. A prévia usa o mesmo recorte 4:3 do site e adapta a largura à seleção de filtros e à tela disponível. A imagem original é preservada; fotos antigas mantêm o recorte central padrão. Ao substituir o arquivo de imagem, o enquadramento volta ao padrão. Salvar, publicar e descartar mantêm seus comportamentos anteriores.

## Agenda de eventos

No painel administrativo, abra **Agenda de eventos**, selecione uma data e cadastre o evento. Use Alterar/Excluir na tabela para editar. Clique em Cadastrar/Alterar evento antes de salvar o rascunho ou publicar. A agenda pública permite navegar entre janeiro de 2025 e dezembro de 2028 e consultar os eventos por dia ou mês. A agenda é independente do tema visual. Limite atual: 200 eventos. Cadastre apenas locais e informações autorizados para divulgação pública.

### Redes sociais
Em Identidade visual, configure os links do Instagram, WhatsApp e YouTube e selecione Sim ou Não para cada um no rodapé. O Instagram continua alimentando o botão do topo. O WhatsApp dos patrocinadores é independente. A galeria continua apenas de fotos. Links vazios ficam ocultos; as alterações seguem o fluxo de rascunho e publicação.

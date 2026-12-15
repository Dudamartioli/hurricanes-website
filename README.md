 <div align="center">

# 🌪️ HURRICANES
### Site Institucional & Sistema de Gerenciamento de Conteúdo

**Uma plataforma web desenvolvida para preservar memórias, divulgar eventos e fortalecer a identidade da turma Hurricanes.**

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)

![Status](https://img.shields.io/badge/STATUS-EM_DESENVOLVIMENTO-FFB703?style=flat-square)
![Architecture](https://img.shields.io/badge/ARQUITETURA-MODULAR-6C63FF?style=flat-square)
![Backend](https://img.shields.io/badge/BACKEND-NODE_HTTP_NATIVO-339933?style=flat-square)

</div>

---

## 📖 Sobre o projeto

O **Hurricanes** é uma aplicação Full Stack desenvolvida para representar a identidade da turma, divulgar informações importantes e reunir registros de diferentes anos.

Mais do que um site institucional, o projeto conta com um **CMS (Content Management System)** próprio, permitindo que um administrador personalize a aparência e gerencie o conteúdo público sem modificar diretamente o código-fonte.

A aplicação foi construída com HTML, CSS, JavaScript e Node.js, utilizando o módulo HTTP nativo do Node, sem dependências externas.

### 🎯 Objetivos

- Desenvolver uma aplicação web responsiva e visualmente personalizada.
- Criar um painel administrativo intuitivo e independente.
- Implementar autenticação e proteção de rotas.
- Permitir o gerenciamento dinâmico de conteúdos.
- Separar alterações em rascunho do conteúdo publicado.
- Organizar o backend em uma arquitetura modular.
- Preservar registros históricos e a identidade visual da turma.

---

## ✨ Principais funcionalidades

### 🌐 Site público

O site foi desenvolvido para oferecer uma experiência visual moderna, responsiva e acessível em diferentes tamanhos de tela.

| Funcionalidade | Descrição |
|---|---|
| 🎨 Identidade visual | Temas, cores, fontes, imagens e efeitos personalizáveis |
| 📱 Responsividade | Layout adaptado para computadores e dispositivos móveis |
| 📅 Agenda de eventos | Calendário interativo com eventos da turma |
| 📸 Galeria histórica | Organização de fotografias por ano e categoria |
| 🤝 Patrocinadores | Divulgação de empresas apoiadoras |
| 🔗 Redes sociais | Integração por links com Instagram, WhatsApp e YouTube |
| 📝 Conteúdo dinâmico | Textos, seções e botões administráveis |
| 🌪️ Temas históricos | Identidades visuais preservadas para diferentes anos |

O acesso ao site público não exige autenticação.

### 🔐 Painel administrativo

O projeto possui uma área administrativa exclusiva, protegida por autenticação.

Por meio do painel, o administrador pode:

- Personalizar a identidade visual.
- Alterar textos, títulos e botões.
- Gerenciar a visibilidade e a ordem das seções.
- Administrar imagens e conteúdos históricos.
- Cadastrar eventos no calendário.
- Configurar patrocinadores e redes sociais.
- Visualizar alterações antes da publicação.
- Salvar rascunhos e publicar conteúdos.
- Descartar alterações não publicadas.

**Diferencial:** o gerenciamento das principais funcionalidades não exige alterações manuais nos arquivos HTML, CSS ou JavaScript.

---

## 🎨 Sistema de identidade visual

O Hurricanes permite a personalização da aparência do site diretamente pelo painel administrativo.

### Personalizações disponíveis

| Elemento | Possibilidades |
|---|---|
| Cores | Personalização das cores do tema |
| Tipografia | Ajuste de fontes |
| Plano de fundo | Imagens, transparência e iluminação |
| Texturas | Biblioteca de texturas decorativas |
| Logo | Personalização da identidade da turma |
| Seções | Ordem, visibilidade e conteúdo |
| Botões | Textos e destinos configuráveis |

### 🕸️ Biblioteca de texturas

O sistema disponibiliza texturas originais e permite cadastrar até **8 texturas personalizadas**.

Cada textura pode ter:

- Nome identificador.
- Imagem PNG, JPG ou WebP.
- Tamanho configurável.
- Opacidade ajustável.
- Pré-visualização.
- Associação ao tema escolhido.

O tamanho máximo por imagem é de 250 KB.

As texturas permanecem disponíveis na biblioteca mesmo quando não estão sendo utilizadas. Os padrões originais são protegidos contra edição.

### Temas históricos

A aplicação inclui identidades visuais de exemplo:

**2025 — Aviação**

**2026 — Black Widows**

O conteúdo é compartilhado entre os temas, enquanto as características visuais de cada identidade são preservadas.

---

## 📝 Gerenciamento de conteúdo

Uma das principais funcionalidades do projeto é o fluxo de edição e publicação.

```text
PAINEL ADMINISTRATIVO
         |
         v
   Editar conteúdo
         |
         v
   Salvar rascunho
         |
         v
   Visualizar prévia
         |
         v
   Publicar alterações
         |
         v
      SITE PÚBLICO
```

### Estados do conteúdo

| Estado | Comportamento |
|---|---|
| Rascunho | Alterações salvas sem modificar o site público |
| Publicado | Conteúdo disponível para os visitantes |
| Descartado | Restauração do conteúdo publicado |

O administrador pode descartar o rascunho e restaurar a versão publicada.

Novas texturas já salvas na biblioteca são preservadas, enquanto edições de texturas publicadas podem ser revertidas.

Esse fluxo permite atualizar o site sem disponibilizar imediatamente alterações incompletas.

---

## 📅 Agenda de eventos

O projeto possui um calendário interativo para divulgar e consultar eventos da turma.

### Funcionalidades

- Cadastro de eventos por data.
- Alteração e exclusão de eventos.
- Navegação mensal pelo calendário.
- Consulta de eventos por dia ou mês.
- Gerenciamento pelo painel administrativo.
- Independência entre agenda e tema visual.

**Período disponível:** janeiro de 2025 a dezembro de 2028.

**Capacidade atual:** até 200 eventos.

As alterações respeitam o fluxo de rascunho e publicação.

---

## 📸 Galeria histórica

A galeria foi desenvolvida para organizar registros da turma de maneira cronológica.

### Organização

**Anos disponíveis:** 2025, 2026, 2027 e 2028.

**Categorias:**

- Filantrópica.
- Recreativa.
- Esportiva.
- Cultural.
- Outros momentos.

Os filtros permitem combinar ano e categoria, independentemente do tema visual ativo.

### Enquadramento das imagens

O painel disponibiliza ferramentas para ajustar a apresentação das fotografias.

| Recurso | Configuração |
|---|---|
| Zoom | 100% a 300% |
| Posição horizontal | 0% a 100% |
| Posição vertical | 0% a 100% |
| Proporção da prévia | 4:3 |
| Restaurar enquadramento | Disponível |
| Preservação do original | Sim |

Ao substituir uma fotografia, o enquadramento retorna ao padrão.

### Limitações atuais

- Até 32 fotografias.
- Até 500 KB por imagem.
- Limite geral de 40 MB por requisição.

O armazenamento atual em JSON é provisório.

---

## 🤝 Patrocinadores e redes sociais

O sistema permite configurar a divulgação de patrocinadores e os canais oficiais da turma.

### Patrocinadores

O administrador pode cadastrar até **12 empresas**, incluindo:

- Nome.
- Logotipo.
- Organização da lista.
- Texto de apresentação.
- Convite para novos patrocinadores.
- Link HTTPS do WhatsApp.

São aceitos arquivos PNG, JPG e WebP de até 150 KB por logotipo.

### Redes sociais

Os links do Instagram, WhatsApp e YouTube podem ser configurados no painel.

Cada rede possui uma opção independente para exibição no rodapé.

Links não configurados permanecem ocultos.

O Instagram também pode aparecer no topo do site, enquanto o WhatsApp dos patrocinadores possui configuração independente.

---

## 🔒 Autenticação e segurança

O painel administrativo foi desenvolvido com mecanismos de proteção para restringir o acesso às funcionalidades de gerenciamento.

| Recurso | Implementação |
|---|---|
| Autenticação | Login administrativo |
| Senhas | Verificação utilizando `scrypt` |
| Sessões | Cookies HttpOnly |
| Política de cookies | SameSite |
| Ambiente de produção | Cookie Secure |
| Controle de acesso | Rotas administrativas protegidas |
| Proteção contra tentativas repetidas | Limitação de tentativas de login |
| Credenciais | Variáveis de ambiente |
| Cadastro público | Desabilitado |

### Sessões administrativas

A autenticação utiliza cookies para manter a sessão do administrador.

O atributo `HttpOnly` impede que o JavaScript executado no navegador leia diretamente o cookie de sessão.

Em produção, o atributo `Secure` restringe o envio do cookie a conexões HTTPS.

O sistema possui um único administrador, sem cadastro público de usuários.

**Observação técnica:** as sessões e os limites de login são mantidos em memória. Reiniciar o servidor encerra as sessões existentes.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização, responsividade e efeitos visuais |
| JavaScript | Interatividade e funcionalidades do frontend |
| Node.js 20+ | Execução do backend |
| HTTP nativo | Servidor e processamento de requisições |
| JSON | Persistência local do conteúdo |
| Node Crypto | Recursos criptográficos para autenticação |
| Git e GitHub | Versionamento e documentação |

### Por que utilizar HTTP nativo?

Nesta versão, o backend foi desenvolvido sem Express ou outras dependências externas.

Essa abordagem permite trabalhar diretamente com os recursos nativos do Node.js, incluindo:

- Recebimento e processamento de requisições HTTP.
- Encaminhamento de rotas.
- Manipulação de cookies.
- Controle de respostas.
- Implementação de autenticação.
- Organização de controllers e middlewares.

A escolha também simplifica a execução local, dispensando a instalação de pacotes externos.

---

## 🏗️ Arquitetura do projeto

A aplicação possui uma organização modular, separando apresentação, regras de negócio, autenticação e persistência.

```text
hurricanes/
│
├── frontend/
│   ├── css/
│   └── scripts/
│
├── backend/
│   ├── server.mjs
│   │
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middlewares/
│   ├── config/
│   ├── utils/
│   │
│   └── data/
│       └── initial.mjs
│
├── data/
│   └── site.json
│
├── test/
│
├── .env.example
└── package.json
```

### Responsabilidades

| Diretório | Responsabilidade |
|---|---|
| `frontend/` | Interface pública e administrativa |
| `routes/` | Definição e encaminhamento de URLs |
| `controllers/` | Processamento das requisições |
| `services/` | Autenticação, sessões e persistência |
| `middlewares/` | Validações e controle de acesso |
| `config/` | Configurações do ambiente |
| `utils/` | Funções auxiliares e validação de dados |
| `backend/data/` | Conteúdo inicial de exemplo |
| `data/` | Dados persistidos localmente |
| `test/` | Testes automatizados |

A separação de responsabilidades facilita a manutenção e a evolução do projeto.

---

## 💾 Persistência de dados

Atualmente, o Hurricanes utiliza armazenamento local em JSON.

O arquivo `data/site.json` é criado automaticamente durante a execução.

### Características

- Persistência local do conteúdo.
- Dados iniciais versionados.
- Separação entre dados de execução e código-fonte.
- Armazenamento de conteúdos e configurações.
- Ausência de dependência de banco de dados externo.

Não é necessário instalar PostgreSQL ou executar scripts SQL.

**Importante:** o diretório de dados deve ser preservado e incluído em uma rotina de backup para evitar perda de alterações.

Para uma futura evolução, a persistência poderá ser migrada para um banco de dados.

---

## 🚀 Como executar o projeto

### Pré-requisitos

- Node.js 20 ou superior.
- Visual Studio Code ou outro editor.
- Terminal PowerShell no Windows.

### 1. Abra o projeto

Abra a pasta `hurricanes` no VS Code.

### 2. Verifique a versão do Node.js

```powershell
node -v
```

### 3. Configure as variáveis de ambiente

Crie o arquivo `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

Configure o e-mail administrativo e uma senha exclusiva com pelo menos 12 caracteres.

**Nunca publique o arquivo `.env` no GitHub.**

### 4. Inicie o servidor

```powershell
npm start
```

### 5. Acesse a aplicação

**Site público**

```text
http://localhost:3000
```

**Painel administrativo**

```text
http://localhost:3000/admin
```

Não é necessário utilizar Live Server.

---

## 🧪 Testes automatizados

O projeto conta com testes HTTP locais para verificar funcionalidades importantes do sistema.

Execute:

```powershell
npm test
```

### Cobertura funcional descrita

| Funcionalidade | Verificação |
|---|---|
| Proteção de rotas | Acesso restrito |
| Autenticação | Login administrativo |
| Rascunhos | Armazenamento de alterações |
| Publicação | Atualização do conteúdo público |
| Logout | Encerramento da sessão |

Os testes utilizam armazenamento temporário.

Também é recomendado validar manualmente a responsividade e o envio de imagens pelo navegador.

---

## 🌍 Publicação e hospedagem

A arquitetura atual exige um ambiente capaz de executar continuamente um processo Node.js e manter um diretório de dados persistente.

### Requisitos de hospedagem

- Suporte ao Node.js.
- Armazenamento persistente.
- HTTPS.
- Variáveis de ambiente.
- Configuração de domínio.
- Processo de servidor contínuo.

A versão atual **não é adequada para publicação direta no GitHub Pages ou para uso na Vercel sem adaptações**, devido ao modelo de execução e armazenamento utilizado.

### Variáveis de produção

```env
NODE_ENV=production
PUBLIC_ORIGIN=https://seu-dominio.com
ADMIN_EMAIL=seu-email
ADMIN_PASSWORD=sua-senha-segura
PORT=3000
DATA_DIR=/caminho/do/armazenamento
```

Os valores devem ser adaptados ao serviço de hospedagem.

### Considerações importantes

- Utilizar uma única instância do servidor.
- Configurar corretamente o proxy e o HTTPS.
- Preservar o armazenamento persistente.
- Implementar uma rotina de backups.
- Revisar os controles de segurança antes da exposição pública.
- Avaliar limites de recursos e capacidade de armazenamento.

A versão atual não possui recuperação de senha por e-mail. A alteração da senha administrativa é realizada pelas variáveis de ambiente, seguida da reinicialização do processo.

---

## 📌 Limitações conhecidas

| Recurso | Limitação atual |
|---|---|
| Persistência | Arquivo JSON local |
| Sessões | Armazenadas em memória |
| Administradores | Uma conta administrativa |
| Recuperação de senha | Não disponível por e-mail |
| Galeria | Até 32 fotos |
| Eventos | Até 200 registros |
| Texturas personalizadas | Até 8 |
| Patrocinadores | Até 12 |
| Upload por requisição | Até 40 MB |

Essas limitações fazem parte da implementação atual e ajudam a definir possíveis melhorias futuras.

---

## 🔮 Possíveis evoluções

Entre as melhorias que podem ser consideradas para versões futuras:

- [ ] Migração da persistência para PostgreSQL.
- [ ] Armazenamento externo de imagens.
- [ ] Recuperação de senha por e-mail.
- [ ] Gerenciamento de múltiplos administradores.
- [ ] Sessões persistentes.
- [ ] Ampliação dos testes automatizados.
- [ ] Monitoramento e registro de erros em produção.
- [ ] Implantação em hospedagem com domínio próprio.

---

## 💡 Conhecimentos aplicados

O desenvolvimento do Hurricanes reúne diferentes competências de desenvolvimento Full Stack.

**Frontend:** criação de interfaces responsivas, personalização visual, manipulação do DOM e interação com APIs.

**Backend:** servidor HTTP, roteamento, controllers, middlewares, autenticação e validação de requisições.

**Segurança:** hash de senhas, cookies de sessão, proteção de rotas e gerenciamento de credenciais.

**Arquitetura:** separação de responsabilidades, modularização e organização do código.

**Engenharia de software:** versionamento, testes automatizados, documentação e gerenciamento de conteúdo.

---

## ⚠️ Conteúdo e direitos de uso

Os textos iniciais foram adaptados de materiais de referência e devem ser revisados antes da publicação.

Confirme nomes, datas, informações e links oficiais.

Utilize apenas fotografias, logotipos e outros materiais cuja divulgação tenha sido autorizada.

A aplicação não inclui fotografias da turma por padrão.

---

<div align="center">

### 🌪️ HURRICANES

**Mais do que um site. Um espaço digital para preservar histórias, divulgar conquistas e representar uma turma.**

Desenvolvido com dedicação, criatividade e tecnologia.

**Full Stack Development | Node.js | JavaScript | CMS**

</div>

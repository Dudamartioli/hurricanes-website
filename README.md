<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:150507,50:780D20,100:C82035&height=190&section=header&text=HURRICANES&fontSize=48&fontColor=FFFFFF&fontAlignY=38&desc=Identidade%2C%20hist%C3%B3ria%20e%20conex%C3%A3o&descAlignY=62&descSize=16" alt="Banner Hurricanes" />

**Site institucional e CMS da turma Hurricanes — UTFPR, Campus Campo Mourão.** 🌪️

Da divulgação de campanhas à preservação das memórias de 2025 a 2028.

![HTML5](https://img.shields.io/badge/HTML5-F8D7DA?style=for-the-badge&logo=html5&logoColor=780D20)
![CSS3](https://img.shields.io/badge/CSS3-F8D7DA?style=for-the-badge&logo=css&logoColor=780D20)
![JavaScript](https://img.shields.io/badge/JavaScript-780D20?style=for-the-badge&logo=javascript&logoColor=FFFFFF)
![Node.js](https://img.shields.io/badge/Node.js%2020%2B-C82035?style=for-the-badge&logo=nodedotjs&logoColor=FFFFFF)
![JSON](https://img.shields.io/badge/JSON-780D20?style=for-the-badge&logo=json&logoColor=FFFFFF)

![Full Stack](https://img.shields.io/badge/Full%20Stack-150507?style=flat-square&logoColor=white)
![CMS Próprio](https://img.shields.io/badge/CMS-Pr%C3%B3prio-C82035?style=flat-square)
![Dependências externas](https://img.shields.io/badge/Depend%C3%AAncias%20externas-0-780D20?style=flat-square)

![Testes automatizados](https://img.shields.io/badge/Testes%20automatizados-15%2F15-780D20?style=flat-square)
![Testes manuais](https://img.shields.io/badge/Testes%20manuais-150%2F150-C82035?style=flat-square)
![Status](https://img.shields.io/badge/Status-Prepara%C3%A7%C3%A3o%20para%20publica%C3%A7%C3%A3o-150507?style=flat-square)

</div>

---

## 🌪️ Sobre o projeto

**Hurricanes** é uma aplicação web Full Stack desenvolvida para representar a identidade da turma, divulgar eventos, valorizar patrocinadores e preservar memórias de diferentes anos.

A proposta vai além de um site institucional: a aplicação possui um **CMS (Content Management System) próprio**, que permite ao administrador gerenciar tanto o conteúdo quanto a identidade visual do site, sem precisar alterar diretamente o código-fonte.

Um dos principais objetivos é proporcionar **autonomia administrativa**, permitindo que o site acompanhe as mudanças da turma ao longo dos anos sem depender constantemente de um desenvolvedor.

O backend utiliza exclusivamente recursos nativos do Node.js, sem Express ou dependências externas.

## 📖 História do projeto

O projeto surgiu da necessidade de substituir a página de links utilizada na bio do Instagram da turma por uma solução própria. Como a identidade visual muda a cada ano, foi desenvolvido um painel administrativo capaz de personalizar o site e preservar o histórico, sem exigir novas alterações no código-fonte.

A aplicação evoluiu para centralizar a apresentação da turma, campanhas, patrocinadores, eventos e memórias em um único endereço. A administração mantém uma identidade permanente em preto e amarelo-manteiga, enquanto a visão pública acompanha o tema escolhido para cada ano.

## ✨ Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

### 🌐 Site público

- Interface responsiva
- Apresentação da turma
- Identidades visuais temáticas
- Agenda interativa de eventos e destaque automático do próximo compromisso
- Lembretes pelo Google Agenda, Outlook ou arquivo `.ics`
- Galeria histórica de fotografias
- Divulgação de patrocinadores
- Links para Instagram, WhatsApp e YouTube
- Prévia de compartilhamento (Open Graph)
- Conteúdo dinâmico, sem login público

</td>
<td width="50%" valign="top">

### ⚙️ Área administrativa

- Login e gerenciamento de sessão
- Personalização de cores, fontes e logo
- Biblioteca de texturas decorativas
- Edição de textos, botões e seções
- CRUD de eventos e galeria com filtros, paginação e enquadramento
- Cadastro de patrocinadores
- Controle de visibilidade e ordenação
- Prévia, rascunho, publicação e descarte

</td>
</tr>
</table>

## 🌟 Diferenciais do projeto

<table>
<tr>
<td width="50%" valign="top">

### 🎨 Identidade visual dinâmica

Personalização de temas, cores, tipografia, fundos, iluminação e texturas diretamente pelo painel administrativo.

</td>
<td width="50%" valign="top">

### 📝 CMS independente

Gerenciamento de conteúdo sem alterações no código, com separação entre rascunho e publicação.

</td>
</tr>
<tr>
<td valign="top">

### 🔐 Autenticação administrativa

Cookies de sessão, proteção de rotas, verificação de senha com scrypt e limitação de tentativas de login.

</td>
<td valign="top">

### ⚡ Backend sem dependências

Servidor HTTP desenvolvido com recursos nativos do Node.js e arquitetura modular.

</td>
</tr>
<tr>
<td valign="top">

### 📅 Preservação histórica

Temas, eventos e registros de diferentes anos organizados sem perder as identidades visuais anteriores.

</td>
<td valign="top">

### 🧪 Qualidade e testes

| Validação | Resultado |
|---|---:|
| Testes automatizados (Node.js) | 15/15 aprovados |
| Checklist manual de funcionalidades | 150/150 aprovados |
| Problemas relatados no checklist manual | 0 |
| Validação no ambiente de produção | Pendente |

Os resultados automatizados foram confirmados em uma cópia reconstruída com as atualizações do projeto. O resultado manual corresponde ao checklist preenchido pela responsável pelo projeto em 15/12/2026. Esses resultados não substituem os testes na hospedagem definitiva.

### Executar os testes

Testes HTTP locais para autenticação, proteção de rotas e gerenciamento do conteúdo publicado.

</td>
</tr>
</table>

## 🧩 Regras de negócio

<details>
<summary><strong>🎨 Identidade visual e temas</strong></summary>

- Temas de exemplo: 2025 — Aviação e 2026 — Black Widows.
- O conteúdo é compartilhado entre os temas; suas configurações visuais são preservadas.
- Cores, fontes, logo, fundo, transparência e intensidade da iluminação são personalizáveis.
- A biblioteca permite até oito texturas personalizadas, em PNG, JPG ou WebP, com até 250 KB por arquivo.
- Tamanho e opacidade das texturas podem ser ajustados e visualizados em uma prévia.
- Os padrões originais (Aranha, Aviação e Sem textura) são somente leitura. Texturas personalizadas permanecem na biblioteca até serem excluídas. A exclusão fica disponível quando nenhum tema do rascunho utiliza a textura; o site público só muda após publicar.

</details>

<details>
<summary><strong>📝 Rascunho, prévia e publicação</strong></summary>

- Alterações podem ser salvas sem modificar o site público.
- A prévia permite conferir o conteúdo antes de publicar.
- A publicação disponibiliza as alterações aos visitantes.
- Descartar o rascunho restaura conteúdos e temas publicados, sem alterar o site público.
- Novas texturas salvas e não excluídas são preservadas; edições e exclusões de texturas presentes na versão publicada são revertidas.
- Alterações locais não salvas são descartadas.

</details>

<details>
<summary><strong>📅 Agenda de eventos</strong></summary>

- Cadastro, alteração e exclusão de eventos por data.
- Consulta pública por dia ou mês, de janeiro de 2025 a dezembro de 2028.
- Capacidade de até 200 eventos.
- A agenda é independente do tema visual.
- Cadastre ou altere o evento antes de salvar o rascunho ou publicar.

</details>

<details>
<summary><strong>📸 Galeria histórica e enquadramento</strong></summary>

- Organização por ano (2025 a 2028) e categoria: Filantrópica, Recreativa, Esportiva, Cultural ou Outros momentos.
- Filtros independentes do tema visual, com ordem cronológica e reorganização dentro da categoria.
- Fotos sem ano permanecem disponíveis em Todos os anos e podem ser classificadas posteriormente.
- O site público exibe apenas os anos com fotos publicadas; o painel mantém os quatro anos disponíveis.
- Zoom de 100% a 300%, posição horizontal e vertical de 0% a 100% e prévia em proporção 4:3.
- Ajustar o enquadramento não modifica o arquivo armazenado; substituir a foto restaura o enquadramento padrão.
- Sem limite fixo de 32 fotos. Novos uploads de até 20 MB são reduzidos para até 1600 px no lado maior e comprimidos para aproximadamente 500 KB ou menos antes do envio. O original de alta resolução não é armazenado para novos uploads.
- Arquivos de fotos separados do JSON, carregamento sob demanda, 24 fotos por lote no site e 20 linhas por página na tabela administrativa.

</details>

<details>
<summary><strong>🤝 Patrocinadores e redes sociais</strong></summary>

- Cadastro de até 12 patrocinadores, com logotipo PNG, JPG ou WebP de até 150 KB, sem nome obrigatório.
- Personalização do título, convite, textos, ordem dos patrocinadores e contato HTTPS pelo WhatsApp.
- Instagram, WhatsApp e YouTube podem ser exibidos ou ocultados individualmente no rodapé.
- O Instagram também alimenta o botão do topo; o WhatsApp dos patrocinadores é independente.
- Links vazios não são exibidos. A galeria permanece exclusivamente de fotos.
- Todas as alterações seguem o fluxo de rascunho, publicação e descarte.

</details>

<details>
<summary><strong>🔐 Controle de acesso</strong></summary>

- O site público não exige login.
- Existe uma única conta administrativa, configurada por variáveis de ambiente.
- Não há cadastro público ou recuperação de senha por e-mail.
- A alteração da senha administrativa exige atualizar a variável de ambiente e reiniciar o processo.

</details>

<details>
<summary><strong>🔔 Compartilhamento, próximos eventos e lembretes</strong></summary>


Em **Apresentação**, configure a imagem (PNG/JPG/WebP, até 1 MB, ideal 1200 × 630), o título e a descrição de compartilhamento, além da opção de exibir o próximo evento. Campos vazios usam a apresentação, a logo do tema ativo ou a imagem padrão. A página pública fornece metadados Open Graph diretamente no HTML, sem depender de JavaScript; a imagem é servida pelo próprio backend, a partir da versão publicada. Configure `PUBLIC_ORIGIN` com o endereço HTTPS definitivo na hospedagem. Aplicativos podem manter a prévia antiga em cache; não é possível garantir a atualização imediata.

O próximo evento usa a data e o horário de Campo Mourão (`America/Sao_Paulo`) e fica oculto se não houver evento futuro ou se a opção for desativada. O botão **Quero ser lembrado** oferece Google Agenda, Outlook e arquivo `.ics` para outros calendários. Eventos sem horário são de dia inteiro; eventos com horário usam duração inicial de uma hora, ajustável no calendário. O arquivo `.ics` sugere lembrete de um dia antes; o visitante deve confirmar o cadastro e as notificações no calendário escolhido. Não há cadastro de visitantes, envio de notificações pelo site nem sincronização de alterações posteriores. Os links de calendário também aparecem nos eventos da agenda pública.

</details>

## 🔄 Fluxo de gerenciamento de conteúdo

```mermaid
flowchart TD
    A[Login administrativo] --> B[Editar conteúdo e identidade visual]
    B --> C[Salvar rascunho]
    C --> D[Visualizar prévia]
    D --> E{Publicar?}
    E -->|Sim| F[Atualizar site público]
    E -->|Revisar| B
    E -->|Descartar| G[Restaurar versão publicada]
    classDef red fill:#780D20,stroke:#C82035,color:#FFFFFF;
    classDef light fill:#F8D7DA,stroke:#C82035,color:#150507;
    class A,B,C,D,F red;
    class E,G light;
```

<!-- GALERIA DO PROJETO: adicione as capturas reais à pasta screenshots/.
Descomente esta seção depois de conferir os nomes dos arquivos.

<h2 align="center">📸 Galeria do Projeto</h2>
<p align="center">Conheça as interfaces públicas e administrativas do <b>Hurricanes</b>.</p>

<h3 align="center">🌪️ Experiência do visitante</h3>
<h4 align="center">01 • Página inicial — Black Widows</h4>
<p align="center"><img src="screenshots/pagina-inicial.png" alt="Página inicial" width="850"></p>
<h4 align="center">02 • Tema Aviação</h4>
<p align="center"><img src="screenshots/tema-aviacao.png" alt="Tema Aviação" width="850"></p>
<h4 align="center">03 • Agenda e eventos</h4>
<p align="center"><img src="screenshots/agenda.png" alt="Agenda pública" width="850"></p>

<h3 align="center">⚙️ Experiência administrativa</h3>
<h4 align="center">04 • Login</h4>
<p align="center"><img src="screenshots/login.png" alt="Login administrativo" width="850"></p>
<h4 align="center">05 • Painel administrativo</h4>
<p align="center"><img src="screenshots/painel-admin.png" alt="Painel administrativo" width="850"></p>
<h4 align="center">06 • Identidade visual</h4>
<p align="center"><img src="screenshots/identidade-visual.png" alt="Editor de identidade visual" width="850"></p>
<h4 align="center">07 • Prévia e publicação</h4>
<p align="center"><img src="screenshots/publicacao.png" alt="Gerenciamento da publicação" width="850"></p>
-->

## 🛠️ Tecnologias e arquitetura

| Camada | Tecnologias |
|---|---|
| Interface | HTML5, CSS3 e JavaScript |
| Servidor | Node.js 20+ e HTTP nativo |
| Persistência | Metadados em JSON e fotos em arquivos separados |
| Autenticação | Cookies, sessões e Node Crypto (scrypt) |
| Testes | Testes HTTP automatizados |
| Versionamento | Git e GitHub |

O sistema separa as responsabilidades do **frontend** e do **backend**, organizando o processamento das requisições em rotas, controllers, serviços e middlewares.

### Arquitetura da aplicação

```mermaid
flowchart TD
    V[Visitante] --> P[Site público]
    A[Administrador] --> M[Painel administrativo]
    P --> H[Servidor HTTP - Node.js]
    M --> H
    H --> R[Routes]
    R --> C[Controllers]
    R -.-> S[Middlewares de segurança]
    C --> T[Services]
    T --> J[(Metadados JSON)]
    T --> I[(Arquivos de fotos)]
    T --> L[Sessões em memória]
    classDef red fill:#780D20,stroke:#C82035,color:#FFFFFF;
    classDef light fill:#F8D7DA,stroke:#C82035,color:#150507;
    class H,R,C,T red;
    class V,A,P,M,S,J,I,L light;
```

### Estrutura de pastas

<details>
<summary><strong>Visualizar organização do projeto</strong></summary>

```text
hurricanes-website/
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── assets/
│   ├── css/
│   └── scripts/
├── backend/
│   ├── server.mjs
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middlewares/
│   ├── config/
│   ├── utils/
│   └── data/
│       └── initial.mjs
├── data/
│   ├── site.json
│   └── gallery/
├── scripts/
│   └── backup.mjs
├── test/
├── .env.example
└── package.json
```

| Diretório | Responsabilidade |
|---|---|
| `frontend/` | Interfaces HTML, estilos e scripts separados |
| `backend/server.mjs` | Inicialização do servidor HTTP |
| `routes/` | Encaminhamento de URLs |
| `controllers/` | Lógica das requisições |
| `services/` | Autenticação, sessões e persistência |
| `middlewares/` | Segurança, origem e controle de acesso |
| `config/` e `utils/` | Configurações, leitura e validação de dados |
| `backend/data/` | Conteúdo inicial versionado |
| `data/` | Dados gerados em execução, não versionados |
| `test/` | Testes automatizados |

</details>

## 💾 Persistência de dados

A versão atual utiliza o arquivo `data/site.json`, criado automaticamente durante a execução. Não é necessário instalar PostgreSQL ou executar scripts SQL.

O JSON guarda os metadados da galeria (legenda, ano, categoria, enquadramento e referência ao arquivo). Os arquivos ficam em `data/gallery/`, com nomes derivados do SHA-256 para evitar duplicação de arquivos iguais. As imagens de identidade, texturas, compartilhamento e logos de patrocinadores ainda usam o armazenamento anterior no JSON.

Na primeira inicialização da versão nova, as fotos antigas embutidas no JSON são copiadas para arquivos separados, sem nova compressão. É criada uma cópia de segurança `site.json.pre-gallery-migration.bak` antes de substituir o JSON de forma atômica. A migração é executada novamente se necessário. Fotos exclusivas do rascunho não são servidas a visitantes anônimos. O limite geral por requisição é de 40 MB para configurações e metadados; cada upload da galeria tem limite de 1 MB de dados de imagem no servidor. A quantidade de fotos é limitada na prática pelo espaço e desempenho disponíveis. Arquivos que deixaram de ser referenciados permanecem no disco para evitar perda acidental; limpeza e retenção serão definidas antes do lançamento.

### Backup e restauração

1. Pare o servidor (`Ctrl+C`) para ter uma cópia consistente.
2. Na pasta do projeto, execute `npm run backup`. Para guardar em outro disco ou pasta, execute `npm run backup -- "D:/Backups/Hurricanes"` (ajuste o caminho).
3. Guarde a pasta de backup em local privado, de preferência em outro dispositivo/serviço seguro. Ela inclui conteúdo publicado e rascunhos, inclusive fotos e possíveis contatos pessoais. Não a envie ao GitHub.
4. Para restaurar, pare o servidor, renomeie a pasta de dados atual para preservá-la e copie a pasta `data` do backup para o caminho configurado em `DATA_DIR` (ou `data/` no projeto). Inicie o servidor e confira o site e o rascunho. Não restaure apenas o JSON sem a pasta `gallery/`.

### Infraestrutura para produção (ainda não publicada)

Use uma única instância Node.js com disco persistente e backups externos. Configure `NODE_ENV=production`, `PUBLIC_ORIGIN=https://<dominio>`, `DATA_DIR` apontando para o volume persistente, `PORT`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` como variáveis de ambiente da hospedagem. Execute `npm run start:production`. Nunca use um diretório temporário de um serviço serverless para os dados. Migre a pasta de dados completa antes de iniciar e confira a persistência após reiniciar. Não versione `.env`, `data/` ou `backups/`; se já tiverem sido enviados, retire-os do rastreamento e troque as credenciais. O plano de hospedagem e suas cotas ainda precisam ser verificados.

## 🚀 Como executar localmente

<details>
<summary><strong>Ver instruções de instalação (Windows / PowerShell)</strong></summary>

### Pré-requisitos

- Node.js 20 ou superior e npm
- Editor de código, como o VS Code

### 1. Abra a pasta do projeto

Abra `hurricanes-website` no VS Code e confira a versão do Node.js:

```powershell
node -v
```

### 2. Configure o ambiente

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env` com seu e-mail administrativo e uma senha forte, exclusiva, de pelo menos 12 caracteres.

> Nunca publique o arquivo `.env` ou credenciais reais no GitHub.

### 3. Inicie o servidor

```powershell
npm start
```

### 4. Acesse a aplicação

| Interface | Endereço |
|---|---|
| Site público | http://localhost:3000 |
| Painel administrativo | http://localhost:3000/admin |

Não é necessário instalar dependências externas, utilizar Live Server ou configurar um banco de dados.

</details>

## 🧪 Qualidade e testes

| Validação | Resultado |
|---|---:|
| Testes automatizados (Node.js) | 15/15 aprovados |
| Checklist manual de funcionalidades | 150/150 aprovados |
| Problemas relatados no checklist manual | 0 |
| Validação no ambiente de produção | Pendente |

Os resultados automatizados foram confirmados em uma cópia reconstruída com as atualizações do projeto. O resultado manual corresponde ao checklist preenchido pela responsável pelo projeto em 15/12/2026. Esses resultados não substituem os testes na hospedagem definitiva.

### Executar os testes

```powershell
npm test
```

Os testes utilizam armazenamento temporário e verificam autenticação, proteção de rotas, rascunho, publicação, logout, agenda, galeria, migração de fotos, redes sociais e compartilhamento. Recomenda-se testar manualmente a responsividade e os uploads de imagens.

## 🔒 Segurança

A aplicação utiliza cookies de sessão `HttpOnly`, política `SameSite`, atributo `Secure` em produção, verificação de senha com `scrypt`, limitação de tentativas de login e proteção das rotas administrativas.

As credenciais são configuradas por variáveis de ambiente. O servidor recusa a senha de exemplo, senhas com menos de 12 caracteres e configurações de produção sem origem HTTPS ou diretório de dados explícito. Utilize uma senha única e longa, e troque a senha caso o arquivo `.env` tenha sido compartilhado. Nunca versione credenciais nem dados privados.

- A sessão expira após oito horas; o logout invalida o token no servidor.
- O rascunho exige autenticação tanto na página de prévia quanto na API. Arquivos privados de configuração, backups e código do backend não são servidos como arquivos estáticos.
- Requisições de escrita devem usar JSON e a origem configurada; sem `PUBLIC_ORIGIN`, apenas origens locais de loopback são aceitas. Para testar em outro dispositivo, configure a origem local explicitamente.
- O login limita tentativas por endereço remoto a oito em uma janela de 15 minutos, limita verificações simultâneas e utiliza scrypt assíncrono. Sessões e limites de login são mantidos em memória; reinícios encerram sessões e a implantação atual deve utilizar uma única instância.
- A aplicação não confia em cabeçalhos de IP encaminhados por clientes. Atrás de um proxy, os visitantes podem compartilhar o mesmo endereço remoto; configure limitação de tráfego no provedor e revise essa integração antes do lançamento.
- Os testes incluem cookies de produção, bloqueio de acesso anônimo, validação de origem e logout. HTTPS real, volume persistente, controles do proxy e backups externos devem ser verificados na hospedagem. Esta revisão não substitui uma auditoria de segurança independente.

## 🌍 Hospedagem e publicação

**Status: desenvolvimento e testes locais concluídos; publicação em preparação.** A hospedagem, o armazenamento persistente em produção, os backups externos e os testes de HTTPS e compartilhamento ainda precisam ser configurados e verificados.

<details>
<summary><strong>Ver requisitos de produção e limitações atuais</strong></summary>

A aplicação requer um processo Node.js contínuo, disco persistente, HTTPS, variáveis de ambiente e configuração de domínio. GitHub Pages não executa esse backend; a versão atual também não é adequada à Vercel sem adaptações no modelo de persistência e execução.

```env
NODE_ENV=production
PUBLIC_ORIGIN=https://endereco-real
ADMIN_EMAIL=seu-email
ADMIN_PASSWORD=sua-senha-segura
PORT=3000
DATA_DIR=/caminho/do/disco-persistente
```

A origem pública deve ser configurada sem barra final. Adapte a porta e o diretório ao serviço escolhido. Revise segurança, backups, proxy e limites de recursos antes de expor a aplicação publicamente. A disponibilidade, os custos e o endereço da hospedagem ainda não foram verificados.

</details>

## 📸 Capturas de tela

As capturas definitivas serão adicionadas após a revisão visual. A seção de galeria comentada neste README contém os caminhos sugeridos para os arquivos em `screenshots/`, sem exibir links quebrados enquanto as imagens não estiverem no repositório.

## 📌 Conteúdo e responsabilidade

Os textos iniciais foram adaptados de materiais de referência para apresentar a gincana de 2026 como histórico. Datas, nomes, informações e links oficiais devem ser conferidos antes da publicação.

Não há fotografias da turma incluídas por padrão. Utilize apenas imagens, logotipos, contatos e informações autorizados para divulgação pública.

---

<div align="center">

**Hurricanes — cada ano, uma história. Uma turma, uma identidade. 🌪️**

Desenvolvido por **Maria Eduarda Brito Lucheti Martioli**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:C82035,50:780D20,100:150507&height=100&section=footer" alt="Rodapé decorativo Hurricanes" />

</div>

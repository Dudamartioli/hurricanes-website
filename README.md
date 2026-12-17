<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:150507,50:780D20,100:C82035&height=190&section=header&text=HURRICANES&fontSize=48&fontColor=FFFFFF&fontAlignY=38&desc=Identidade%2C%20hist%C3%B3ria%20e%20conex%C3%A3o&descAlignY=62&descSize=16" alt="Banner Hurricanes" />

**Website oficial da turma Hurricanes — UTFPR, Campus Campo Mourão.** 🌪️

Uma identidade que evolui. Uma história que permanece.

![HTML5](https://img.shields.io/badge/HTML5-F8D7DA?style=for-the-badge&logo=html5&logoColor=780D20)
![CSS3](https://img.shields.io/badge/CSS3-F8D7DA?style=for-the-badge&logo=css&logoColor=780D20)
![JavaScript](https://img.shields.io/badge/JavaScript-780D20?style=for-the-badge&logo=javascript&logoColor=FFFFFF)
![Node.js](https://img.shields.io/badge/Node.js-C82035?style=for-the-badge&logo=nodedotjs&logoColor=FFFFFF)
![Supabase](https://img.shields.io/badge/Supabase-780D20?style=for-the-badge&logo=supabase&logoColor=FFFFFF)
![Vercel](https://img.shields.io/badge/Vercel-150507?style=for-the-badge&logo=vercel&logoColor=FFFFFF)

[![Acessar site oficial](https://img.shields.io/badge/ACESSAR%20SITE%20OFICIAL-C82035?style=for-the-badge&logo=vercel&logoColor=white)](https://hurricanes-utfpr.vercel.app/)

</div>

---

## 🌪️ Sobre o projeto

O **Hurricanes** é o website da turma do Curso Técnico Integrado em Informática da UTFPR — Campus Campo Mourão. Criado para substituir a página de links da bio do Instagram, reúne campanhas, eventos, patrocinadores e memórias da trajetória da turma entre **2025 e 2028**.

A proposta é permitir que a turma atualize o conteúdo e a identidade visual ao longo dos anos, sem precisar alterar o código-fonte.

---

## ✨ Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

### 🌐 Experiência do visitante

- Página responsiva com identidade temática.
- Galeria de fotos por ano e categoria.
- Agenda e integração com calendários pessoais.
- Campanhas, patrocinadores e redes sociais.

</td>
<td width="50%" valign="top">

### ⚙️ Área administrativa

- Personalização de temas, cores e texturas.
- Gerenciamento de conteúdos, fotos e eventos.
- Controle de visibilidade e ordenação.
- Rascunho, prévia, publicação e descarte.

</td>
</tr>
</table>

---

<h2 align="center">📸 Galeria do projeto</h2>
<p align="center">Conheça as principais telas do <strong>Hurricanes</strong>.</p>

<h3 align="center">🌐 Experiência do visitante</h3>

<h4 align="center">01 • Página inicial</h4>
<p align="center">Apresentação da turma, identidade visual temática e destaque do próximo evento.</p>
<p align="center"><img src="screenshots/pagina-inicial.png" alt="Página inicial — Hurricanes" width="850"></p>

<br>

<h4 align="center">02 • Galeria de memórias</h4>
<p align="center">Registros da trajetória da turma, organizados por ano e categoria.</p>
<p align="center"><img src="screenshots/galeria.png" alt="Galeria de memórias — Hurricanes" width="850"></p>

<br>

<h4 align="center">03 • Agenda de eventos</h4>
<p align="center">Calendário interativo com os compromissos da turma e integração com agendas pessoais.</p>
<p align="center"><img src="screenshots/agenda.png" alt="Agenda de eventos — Hurricanes" width="850"></p>

<br>

<h4 align="center">04 • Patrocinadores</h4>
<p align="center">Espaço dedicado à divulgação dos apoiadores e ao contato para novas parcerias.</p>
<p align="center"><img src="screenshots/patrocinadores.png" alt="Patrocinadores — Hurricanes" width="850"></p>

<br>

---

<h3 align="center">⚙️ Experiência administrativa</h3>

<h4 align="center">05 • Painel administrativo</h4>
<p align="center">Gerenciamento centralizado do conteúdo e da identidade visual do site.</p>
<p align="center"><img src="screenshots/painel-admin.png" alt="Painel administrativo — Hurricanes" width="850"></p>

<br>

<h4 align="center">06 • Gerenciamento da agenda</h4>
<p align="center">Cadastro, edição e organização dos eventos exibidos no calendário público.</p>
<p align="center"><img src="screenshots/agenda-admin.png" alt="Gerenciamento da agenda — Hurricanes" width="850"></p>

<br>

---

## 💎 Diferenciais

<table>
<tr>
<td width="50%" valign="top">

### 🎨 Identidade que evolui
Temas personalizáveis que preservam a aparência de cada edição.

</td>
<td width="50%" valign="top">

### 📝 Publicação controlada
Alterações revisadas em rascunho antes de chegarem aos visitantes.

</td>
</tr>
<tr>
<td valign="top">

### 📸 Imagens otimizadas
Compressão, filtros, paginação e ajuste de enquadramento.

</td>
<td valign="top">

### 🔐 Administração protegida
Sessões, cookies protegidos, validação de origem e limitação de tentativas de login.

</td>
</tr>
<tr>
<td valign="top">

### 📅 Agenda integrada
Próximos eventos e exportação para Google Agenda, Outlook e `.ics`.

</td>
<td valign="top">

### ☁️ Persistência na nuvem
Dados e mídias no Supabase, com backup verificável.

</td>
</tr>
</table>

---

## 🛠️ Arquitetura

Backend modular em Node.js, com responsabilidades separadas entre rotas, controllers, serviços e middlewares. Hospedado na Vercel com persistência no Supabase.

```mermaid
flowchart LR
    A[Site público e administração] --> B[Node.js / Vercel]
    B --> C[(Supabase PostgreSQL)]
    B --> D[(Supabase Storage)]
    classDef red fill:#780D20,stroke:#C82035,color:#FFFFFF;
    classDef light fill:#F8D7DA,stroke:#C82035,color:#150507;
    class B red;
    class A,C,D light;
```

---

## 🚀 Executar o projeto

<details>
<summary><strong>💻 Como executar localmente — clique para expandir</strong></summary>

<br>

**Pré-requisitos:** Node.js 20.6+ (recomenda-se 22 ou superior), npm e Git.

### 1. Clone o repositório

```powershell
git clone https://github.com/Dudamartioli/hurricanes-website.git
cd hurricanes-website
```

### 2. Configure o `.env`

Na raiz do projeto, copie o modelo (Windows / PowerShell):

```powershell
Copy-Item .env.example .env
```

Edite o `.env` com os valores do seu ambiente local:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=COLOQUE_SUA_SENHA_SEGURA
PORT=3000
STORAGE_MODE=local
```

Escolha um e-mail para o login administrativo e uma senha exclusiva de pelo menos 12 caracteres, diferente do valor de exemplo. A opção `local` cria os dados na pasta `data/`, sem acessar o ambiente oficial.

### 3. Inicie o servidor

```powershell
npm start
```

### 4. Acesse a aplicação

| Interface | Endereço |
|---|---|
| Site público | [http://localhost:3000](http://localhost:3000) |
| Administração | [http://localhost:3000/admin](http://localhost:3000/admin) |

Para acessar a administração, acrescente `/admin` ao endereço do site. No ambiente local, utilize as credenciais definidas no `.env`. Na versão publicada, o endereço é [https://hurricanes-utfpr.vercel.app/admin](https://hurricanes-utfpr.vercel.app/admin), com acesso restrito à conta administrativa configurada na hospedagem.

Para desligar o servidor local, pressione `Ctrl+C` no terminal. Não é necessário abrir o Live Server.

> Nunca publique o `.env`, credenciais reais, a pasta `data/` ou `backups/`.

</details>

<details>
<summary><strong>☁️ Configuração opcional do Supabase</strong></summary>

<br>

Para utilizar um projeto Supabase já configurado, mantenha as credenciais administrativas e a porta e substitua o modo de armazenamento:

```env
STORAGE_MODE=supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua_chave_secreta
SUPABASE_BUCKET=hurricanes-media
SUPABASE_STATE_ID=site-vercel-test
```

Use um estado existente no banco de desenvolvimento, separado da produção. Consulte [docs/vercel.md](docs/vercel.md) e [docs/vercel-setup.sql](docs/vercel-setup.sql) para detalhes da infraestrutura. No ambiente local, não habilite `HURRICANES_SERVERLESS` nem `NODE_ENV=production`; deixe `PUBLIC_ORIGIN` ausente ou use `http://localhost:3000`.

</details>

<details>
<summary><strong>💾 Backup dos dados e imagens</strong></summary>

<br>

```powershell
npm run backup
```

Cria uma cópia dos dados e mídias do ambiente definido no `.env`. Para o backup oficial, confira `STORAGE_MODE=supabase` e `SUPABASE_STATE_ID=site` antes de executar. Guarde o resultado em local privado.

</details>

---

<div align="center">

**Hurricanes — cada ano, uma história. Uma turma, uma identidade. 🌪️**

Desenvolvido por **Maria Eduarda Brito Lucheti Martioli**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:C82035,50:780D20,100:150507&height=100&section=footer" alt="Rodapé decorativo Hurricanes" />

</div>

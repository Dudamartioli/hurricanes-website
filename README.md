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

O **Hurricanes** nasceu da necessidade de substituir a página de links da bio do Instagram da turma por um website próprio. A aplicação centraliza campanhas, eventos, patrocinadores e registros da trajetória acadêmica de **2025 a 2028**.

Seu principal diferencial é a autonomia administrativa: conteúdo e identidade visual podem ser atualizados diretamente pelo painel, sem alterar o código-fonte, acompanhando a evolução da turma ao longo dos anos.

## ✨ Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

### 🌐 Site público

- Interface responsiva e temática.
- Galeria de memórias organizada por ano e categoria.
- Agenda com destaque do próximo evento e integração com calendários pessoais.
- Divulgação de campanhas e patrocinadores.
- Links de redes sociais e prévia de compartilhamento personalizada.

</td>
<td width="50%" valign="top">

### ⚙️ Painel administrativo

- Acesso exclusivo por autenticação.
- Personalização de temas, cores, fontes, logos e texturas.
- Gerenciamento de seções, links, fotos, eventos e patrocinadores.
- Controle de visibilidade e ordenação do conteúdo.
- Prévia, rascunho, publicação e descarte de alterações.

</td>
</tr>
</table>

## 💎 Diferenciais

| Recurso | Aplicação no projeto |
|---|---|
| 🎨 **Identidade visual dinâmica** | Temas personalizáveis, com preservação das configurações de diferentes anos. |
| 📝 **Publicação controlada** | Alterações podem ser revisadas em rascunho antes de aparecerem no site público. |
| 📸 **Gerenciamento de imagens** | Compressão, filtros, paginação, carregamento sob demanda e ajuste de enquadramento. |
| 🔐 **Segurança administrativa** | Sessões, cookies protegidos, validação de origem e limitação de tentativas de login. |
| ☁️ **Persistência em nuvem** | Dados e mídias armazenados no Supabase, com backup verificável. |

## 🛠️ Arquitetura

O projeto separa interface, rotas, controllers, serviços e middlewares, com hospedagem na Vercel e persistência de dados no Supabase.

```mermaid
flowchart LR
    A[Site público e painel] --> B[API Node.js na Vercel]
    B --> C[Routes e Controllers]
    C --> D[Services]
    D --> E[(Supabase PostgreSQL)]
    D --> F[(Supabase Storage)]
    classDef red fill:#780D20,stroke:#C82035,color:#FFFFFF;
    classDef light fill:#F8D7DA,stroke:#C82035,color:#150507;
    class B,C,D red;
    class A,E,F light;
```

## 🚀 Como executar localmente

**Pré-requisito:** Node.js 20.6+ e npm (recomenda-se Node.js 22 ou superior).

### 1. Baixe o projeto

```powershell
git clone https://github.com/Dudamartioli/hurricanes-website.git
cd hurricanes-website
```

### 2. Configure o arquivo `.env`

Na raiz do projeto, copie o arquivo de exemplo (Windows / PowerShell):

```powershell
Copy-Item .env.example .env
```

Abra o `.env` e configure:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=COLOQUE_SUA_SENHA_SEGURA
PORT=3000
STORAGE_MODE=local
```

Substitua o e-mail e a senha pelas suas credenciais locais. A senha precisa ter pelo menos 12 caracteres. O modo `local` cria os dados na pasta `data/`, sem precisar acessar o banco de produção.

<details>
<summary><strong>☁️ Configuração opcional com Supabase</strong></summary>

Para utilizar um projeto Supabase já configurado, substitua `STORAGE_MODE=local` e preencha as variáveis abaixo:

```env
STORAGE_MODE=supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua_chave_secreta
SUPABASE_BUCKET=hurricanes-media
SUPABASE_STATE_ID=site-vercel-test
```

Mantenha também as credenciais administrativas e a porta definidas anteriormente. O identificador deve corresponder a um estado de dados existente, separado da produção para desenvolvimento. Para executar localmente, não habilite `HURRICANES_SERVERLESS` nem `NODE_ENV=production`; deixe `PUBLIC_ORIGIN` ausente ou configure `http://localhost:3000`.

</details>

> **Importante:** nunca envie o `.env`, a pasta `data/`, backups ou credenciais reais ao GitHub. Utilize o `.env.example` como modelo.

### 3. Inicie o servidor

```powershell
npm start
```

### 4. Acesse a aplicação

| Interface | Endereço |
|---|---|
| 🌐 Site público | [http://localhost:3000](http://localhost:3000) |
| ⚙️ Painel administrativo | [http://localhost:3000/admin](http://localhost:3000/admin) |

Entre no painel com o e-mail e a senha definidos no `.env`. Para encerrar o servidor, pressione `Ctrl+C` no terminal.

## 💾 Backup

```powershell
npm run backup
```

O comando gera uma cópia dos dados e mídias do ambiente configurado no `.env`, com verificação de integridade. Guarde o backup em um local privado.

---

<div align="center">

**Hurricanes — cada ano, uma história. Uma turma, uma identidade. 🌪️**

Desenvolvido por **Maria Eduarda Brito Lucheti Martioli**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:C82035,50:780D20,100:150507&height=100&section=footer" alt="Rodapé decorativo Hurricanes" />

</div>

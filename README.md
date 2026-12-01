<div align="center">

<img src="public/logo.svg" width="72" alt="Logo do FinanceFlow" />

# FinanceFlow

**Seu dinheiro organizado, direto do celular.**

Aplicativo web de finanças pessoais com interface *mobile-first*, desenvolvido com React, TypeScript e Firebase.
Pode ser instalado na tela inicial do celular e funciona sem internet.

![Versão](https://img.shields.io/badge/versão-1.3.1-079697)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)

**[Acessar o app online →](https://financeflow-2f2f5.web.app)**

<sub>Funciona no navegador do celular ou do computador. Crie uma conta com e-mail ou entre com o Google.</sub>

[Funcionalidades](#funcionalidades) ·
[Telas](#telas) ·
[Identidade visual](#identidade-visual) ·
[Tecnologias](#tecnologias) ·
[Como executar](#como-executar) ·
[Firebase](#configuração-do-firebase) ·
[Estrutura](#estrutura-do-projeto) ·
[Roadmap](#roadmap)

</div>

---

## Funcionalidades

| Recurso | Descrição |
|---|---|
| **Dashboard** | Saldo total em destaque, receitas e despesas do mês e um cartão de gráficos com resultado mensal, fluxo e gastos por categoria |
| **Transações** | Registro de receitas, despesas e transferências, com busca, filtros por tipo, categoria, período e valor, e total da lista filtrada |
| **Lançamento rápido** | Valor e categoria em dois toques, atalhos com os lançamentos mais frequentes e autocompletar pelo histórico |
| **Lista de compras** | Valor de cada item com total na hora; a lista fica salva no aparelho e vira uma única despesa ao finalizar |
| **Metas financeiras** | Criação de metas, acompanhamento do progresso e registro de aportes |
| **Conquistas** | Conquistas desbloqueadas conforme o avanço nas metas |
| **Conversor de moedas** | Cotações atualizadas pela API Frankfurter |
| **Relatórios** | Exportação das transações em CSV e PDF |
| **Perfil** | Foto, dados pessoais, cartões e preferências |
| **App instalável (PWA)** | Ícone na tela inicial, abertura em tela cheia e aviso quando há versão nova |
| **Modo offline** | Mostra os dados já carregados e aceita lançamentos sem internet, sincronizando depois |
| **Login** | E-mail e senha ou conta Google |
| **Tema e idioma** | Tema claro e escuro; português e inglês |
| **Celular e computador** | Barra inferior com botão de nova transação no celular; barra lateral e telas em duas colunas no computador |

---

## Telas

<table align="center">
  <tr>
    <td align="center" width="260"><b>Login</b><br /><br /><img src="docs/screenshots/login.png" width="230" alt="Tela de login" /></td>
    <td align="center" width="260"><b>Dashboard</b><br /><br /><img src="docs/screenshots/dashboard.png" width="230" alt="Dashboard com saldo, receitas e despesas" /></td>
    <td align="center" width="260"><b>Gráficos</b><br /><br /><img src="docs/screenshots/graficos.png" width="230" alt="Gráficos de evolução e gastos por categoria" /></td>
  </tr>
  <tr>
    <td align="center" width="260"><b>Transações</b><br /><br /><img src="docs/screenshots/transacoes.png" width="230" alt="Lista de transações" /></td>
    <td align="center" width="260"><b>Metas</b><br /><br /><img src="docs/screenshots/metas.png" width="230" alt="Metas financeiras" /></td>
    <td align="center" width="260"><b>Conversor de moedas</b><br /><br /><img src="docs/screenshots/conversor.png" width="230" alt="Conversor de moedas" /></td>
  </tr>
  <tr>
    <td align="center" width="260"><b>Perfil</b><br /><br /><img src="docs/screenshots/perfil.png" width="230" alt="Perfil do usuário" /></td>
    <td align="center" width="260"><b>Tema claro</b><br /><br /><img src="docs/screenshots/tema-claro.png" width="230" alt="Dashboard no tema claro" /></td>
    <td align="center" width="260"></td>
  </tr>
</table>

<p align="center"><b>No computador</b></p>
<p align="center"><img src="docs/screenshots/computador.png" width="760" alt="Dashboard no computador, com barra lateral e duas colunas" /></p>

<p align="center"><sub>Telas com dados de demonstração.</sub></p>

---

## Identidade visual

<img src="public/logo.svg" width="56" align="left" alt="" />

O símbolo junta as duas letras **f** de *Finance* e *Flow* numa ligadura, atravessadas por um único traço: o fluxo que organiza as duas partes. Funciona sozinho como ícone do app, a partir de 16 px.

<br clear="left" />

| | |
|---|---|
| **Cores da marca** | `#020E0F` (fundo, 45%) · `#02140A` (faixas, 30%) · `#079697` (teal, ação principal, 15%) · `#5B6BF5` (azul, acento, 10%) |
| **Significado** | Receita, despesa e alerta têm cores próprias, diferentes do teal da marca. Todo texto passa de 4,5:1 de contraste nos dois temas. |
| **Tipografia** | [Manrope](https://fonts.google.com/specimen/Manrope) para títulos e marca; [Inter](https://rsms.me/inter/) para textos e valores, com números tabulares |
| **Ícones** | [Lucide](https://lucide.dev), em traço, sem emojis na interface |

Os tokens (cores, raios, botões, campos e cartões) ficam em [`src/styles/theme.css`](src/styles/theme.css), e o logo em [`public/logo.svg`](public/logo.svg) e [`Logo.tsx`](src/app/components/shared/Logo.tsx).

---

## Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| [React 18](https://react.dev) | Biblioteca de interface |
| [TypeScript](https://www.typescriptlang.org) | Tipagem estática |
| [Vite](https://vite.dev) | Bundler e servidor de desenvolvimento |
| [Tailwind CSS](https://tailwindcss.com) | Estilização |
| [Firebase Auth](https://firebase.google.com/docs/auth) | Autenticação (e-mail/senha e Google) |
| [Cloud Firestore](https://firebase.google.com/docs/firestore) | Banco de dados em nuvem, com cache offline |
| [Firebase Hosting](https://firebase.google.com/docs/hosting) | Hospedagem |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app) | Manifesto e service worker (app instalável) |
| [Motion](https://motion.dev) | Animações |
| [Recharts](https://recharts.org) | Gráficos financeiros |
| [Lucide React](https://lucide.dev) | Ícones |
| [Fontsource](https://fontsource.org) | Fontes Inter e Manrope servidas pelo próprio app (funcionam offline) |

### API externa: Frankfurter

O conversor usa a [Frankfurter API](https://frankfurter.dev), gratuita e sem chave de acesso. A última cotação consultada fica guardada para uso offline.

| Endpoint | Para que serve |
|---|---|
| `GET https://api.frankfurter.dev/v2/currencies` | Lista as moedas disponíveis |
| `GET https://api.frankfurter.dev/v2/rates?base=BRL&quotes=USD` | Cotação entre duas moedas |

---

## Como executar

**Pré-requisitos:** [Node.js](https://nodejs.org) 18 ou superior e um projeto no Firebase ([veja abaixo](#configuração-do-firebase)).

```bash
# 1. Clone o repositório
git clone https://github.com/Victor-Hugo-Guilherme-Matheus/Finance-Flow.git
cd Finance-Flow

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env   # e preencha com os dados do seu Firebase

# 4. Rode em modo de desenvolvimento
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run typecheck` | Checa os tipos do TypeScript |
| `npm test` | Roda os testes |
| `npm run deploy:regras` | Publica as regras de segurança do Firestore |

---

## Configuração do Firebase

<details>
<summary><b>Passo a passo</b></summary>

### 1. Crie um projeto
Acesse o [console do Firebase](https://console.firebase.google.com) e crie um novo projeto.

### 2. Ative os serviços
- **Authentication** → E-mail/senha
- **Firestore Database** → Modo de produção → Região `southamerica-east1`

### 3. Registre o app web e configure o `.env`
No console, clique em **Adicionar app** → ícone Web (`</>`) e copie os dados da configuração do SDK para o arquivo `.env`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

> O arquivo `.env` não é enviado ao GitHub. Se publicar o app em outra hospedagem (Vercel, Netlify etc.), cadastre as mesmas variáveis no painel dela.

### 4. Publique as regras de segurança
As regras em `firestore.rules` garantem que cada usuário só acesse os próprios dados:

```bash
npx firebase-tools login
npm run deploy:regras
```

### 5. Login com Google (opcional)
1. No console do Firebase: **Authentication → Método de login → Adicionar novo provedor → Google → Ativar**.
2. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), abra o cliente OAuth *Web client (auto created by Google Service)* e adicione:
   - em **Origens JavaScript autorizadas**: `https://SEU-PROJETO.web.app`
   - em **URIs de redirecionamento autorizados**: `https://SEU-PROJETO.web.app/__/auth/handler`

No Firebase Hosting, o app usa o próprio domínio para o login. Isso evita que o login por redirecionamento falhe em navegadores que bloqueiam cookies de terceiros.

### 6. Publique o app (opcional)
```bash
npm run build
npx firebase-tools deploy --only hosting
```

A versão publicada fica em **https://financeflow-2f2f5.web.app**.

</details>

---

## Banco de dados

Tudo de um usuário fica dentro do documento dele:

```
users/{uid}                        perfil
users/{uid}/transactions/{id}      receitas, despesas e transferências
users/{uid}/goals/{id}             metas
users/{uid}/cards/{id}             cartões (só os 4 últimos dígitos)
users/{uid}/settings/preferences   preferências
users/{uid}/settings/profilePhoto  foto de perfil
```

Campos, regras e migração dos dados antigos: [docs/banco-de-dados.md](docs/banco-de-dados.md).

---

## Segurança

- Cada usuário só lê e altera os próprios dados, e cada documento só aceita os campos esperados (regras em `firestore.rules`).
- As chaves do Firebase ficam no `.env`, fora do repositório.
- Cartões guardam apenas os 4 últimos dígitos; número completo e CVV nunca são salvos.

---

## Estrutura do projeto

```
public/                    # Ícones do app e logo
src/
├── app/
│   ├── App.tsx            # Navegação entre telas
│   └── components/        # Telas e modais
│       └── shared/        # Logo, cabeçalho, linha de transação, campo de valor e outros reaproveitáveis
├── context/               # Estado global (autenticação e finanças)
├── i18n/                  # Traduções PT/EN
├── services/              # Firebase (db.ts = caminhos do banco), câmbio e foto
├── styles/                # Tema e estilos globais
├── theme/                 # Tema claro/escuro
├── types/                 # Tipos TypeScript
└── utils/                 # Formatação, validação, cálculos e relatórios
```

---

## Versões

A versão atual é a **1.3.1**. O histórico completo está no [CHANGELOG](CHANGELOG.md).

Para lançar uma versão nova, atualize o campo `version` do `package.json` (o app exibe esse número no rodapé do Perfil) e registre as mudanças no `CHANGELOG.md`.

---

## Roadmap

- [x] Regras de segurança do Firestore
- [x] Configuração do Firebase via `.env`
- [x] Cartões sem dados sensíveis
- [x] Recuperação de senha pelo Firebase
- [x] Banco organizado por usuário
- [x] Login com Google
- [x] Publicado no Firebase Hosting
- [x] App instalável (PWA) e modo offline
- [x] Redesign visual e nova identidade
- [ ] Login com Apple
- [ ] Orçamento por categoria com alertas
- [ ] Fatura de cartão, parcelamento e contas recorrentes
- [ ] Importação de extrato (OFX/CSV)

---

## Equipe

<table>
  <tr>
    <td align="center" width="160">
      <a href="https://github.com/ViktorHSO">
        <img src="https://github.com/ViktorHSO.png" width="80" height="80" alt="Victor Hugo" /><br />
        <b>Victor Hugo</b>
      </a>
    </td>
    <td align="center" width="160">
      <a href="https://github.com/guilherme07O">
        <img src="https://github.com/guilherme07O.png" width="80" height="80" alt="Guilherme Matheus" /><br />
        <b>Guilherme Matheus</b>
      </a>
    </td>
  </tr>
</table>

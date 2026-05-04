# Documentação Técnica — Monitora ESF

## 1. Visão Geral

O **Monitora ESF** é um aplicativo mobile desenvolvido como projeto acadêmico para a disciplina de Inclusão e Acessibilidade Digital. O app é uma evolução de um sistema web já existente, com o objetivo de digitalizar e modernizar a coleta de dados de pacientes com **Hipertensão Arterial (HAS)** e **Diabetes** no contexto da **Estratégia de Saúde da Família (ESF)**.

### Problema resolvido

O sistema original era um site simples que salvava dados apenas no `localStorage` do navegador — ou seja, os dados ficavam presos em um único dispositivo e se perdiam ao limpar o browser. Não havia autenticação, histórico persistente ou acesso remoto.

O app resolve isso com:
- Autenticação de agentes de saúde
- Armazenamento em nuvem (Firebase Firestore)
- Acesso de qualquer dispositivo
- Histórico permanente por paciente

---

## 2. Tecnologias Utilizadas

### 2.1 React Native
**O que é:** framework para desenvolvimento de aplicativos mobile usando JavaScript/TypeScript. Permite escrever um único código que roda tanto em Android quanto em iOS.

**Por que foi escolhido:** amplamente utilizado no mercado, com grande comunidade e documentação. Permite desenvolvimento multiplataforma sem abrir mão de desempenho nativo.

---

### 2.2 Expo (SDK 54)
**O que é:** plataforma construída sobre o React Native que simplifica o ambiente de desenvolvimento. Fornece ferramentas, bibliotecas e um fluxo de build gerenciado.

**Por que foi escolhido:** elimina a necessidade de configurar Android Studio / Xcode para desenvolver. Permite testar o app em um dispositivo físico via QR Code com o aplicativo **Expo Go**.

**Principais recursos utilizados:**
- `expo-router` — navegação entre telas
- `expo-status-bar` — controle da barra de status do sistema
- `expo-splash-screen` — tela de carregamento inicial
- `expo-constants` — acesso a variáveis de ambiente

---

### 2.3 Expo Router (v6)
**O que é:** sistema de navegação baseado em arquivos (file-based routing), similar ao Next.js para web. Cada arquivo dentro da pasta `app/` vira automaticamente uma rota/tela.

**Por que foi escolhido:** organiza a navegação de forma intuitiva. A estrutura de pastas já documenta o fluxo do app. Suporta grupos de rotas (ex: rotas protegidas por autenticação).

**Grupos de rotas utilizados:**
- `(auth)/` — telas públicas (login, cadastro)
- `(app)/` — telas protegidas (exigem login)

---

### 2.4 TypeScript
**O que é:** superset do JavaScript que adiciona tipagem estática. Detecta erros antes de executar o código.

**Por que foi escolhido:** aumenta a segurança do código em um contexto de dados clínicos, onde erros de tipo (ex: salvar texto onde se espera número) podem causar problemas sérios. Melhora o autocomplete e a manutenção do código.

---

### 2.5 Firebase

Plataforma de backend como serviço (BaaS) do Google, utilizada em dois módulos:

#### Firebase Authentication
**O que é:** serviço de autenticação gerenciado.

**Como é usado:** autenticação dos agentes de saúde com e-mail e senha. O Firebase gerencia tokens de sessão, renovação automática e persistência de login.

**Recurso adicional:** `updateProfile` — salva o nome do agente no perfil Firebase Auth, dispensando uma consulta ao Firestore apenas para exibir o nome.

#### Cloud Firestore
**O que é:** banco de dados NoSQL orientado a documentos, em tempo real.

**Como é usado:** armazenamento de pacientes e aferições. Os dados ficam na nuvem e podem ser acessados de qualquer dispositivo autenticado.

**Modelagem:**
```
/pacientes/{sus}           ← número do SUS como ID (garante unicidade natural)
  nome, sus, condicoes[], agenteCriadorId, criadoEm, updatedAt

/pacientes/{sus}/aferições/{id}
  tipo: 'HAS' | 'DIABETES'
  data, agenteId, observacoes
  [campos específicos por tipo]
```

**Por que NoSQL:** os dados de aferição variam por tipo (HAS tem campos diferentes de Diabetes). O modelo de documentos acomoda essa variação sem necessidade de múltiplas tabelas com campos nulos.

---

### 2.6 @react-native-async-storage/async-storage
**O que é:** armazenamento local chave-valor para React Native (equivalente ao `localStorage` do browser).

**Como é usado:** exclusivamente para persistir a sessão do Firebase entre fechamentos do app. Configurado na inicialização do Firebase Auth via `getReactNativePersistence`.

---

### 2.7 @expo/vector-icons
**O que é:** biblioteca de ícones que inclui conjuntos populares como Ionicons, MaterialCommunityIcons, FontAwesome, entre outros.

**Como é usado:** ícones nos campos de formulário (e-mail, senha, pessoa) e na interface geral.

---

### 2.8 react-native-safe-area-context
**O que é:** fornece o componente `SafeAreaView`, que respeita as áreas seguras do dispositivo (notch, barra de navegação, Dynamic Island no iPhone).

**Por que não usar o `SafeAreaView` do React Native:** a versão nativa foi depreciada. Esta biblioteca é a recomendada pelo Expo e pelo React Navigation.

---

## 3. Arquitetura do Projeto

### 3.1 Estrutura de Pastas

```
app/                     ← telas (Expo Router)
  _layout.tsx            ← raiz: inicializa AuthProvider e guarda de autenticação
  (auth)/                ← grupo de rotas públicas
    login.tsx            ← login e cadastro de agente (mesma tela, toggle)
  (app)/                 ← grupo de rotas protegidas
    dashboard.tsx        ← lista de pacientes com busca em tempo real
    identificar.tsx      ← identificação/cadastro do paciente com salvamento no Firestore

components/              ← componentes reutilizáveis de UI
  InputField.tsx         ← campo de formulário com ícone e estado de foco
  PacienteCard.tsx       ← card do paciente com nome, SUS mascarado e badges de condição

context/                 ← contextos React
  AuthContext.tsx        ← estado global de autenticação (user, loading)

hooks/                   ← hooks personalizados
  use-pacientes.ts       ← listener em tempo real da coleção de pacientes no Firestore

services/                ← comunicação com serviços externos
  firebase.ts            ← inicialização do Firebase (app, auth, db)
  auth.ts                ← funções: login, registerWithName, logout
  pacientes.ts           ← salvarPaciente (cria ou atualiza pelo SUS)

types/                   ← tipagens TypeScript
  agente.ts
  paciente.ts
  afericao.ts

constants/
  theme.ts               ← paleta de cores centralizada
```

### 3.2 Guarda de Autenticação (Auth Guard)

O arquivo `app/_layout.tsx` monitora o estado de autenticação em tempo real via `onAuthStateChanged` do Firebase. Se o usuário não estiver logado, é redirecionado automaticamente para a tela de login. Se já estiver logado, vai direto para o dashboard. Isso garante que nenhuma tela protegida seja acessível sem sessão ativa.

### 3.3 Variáveis de Ambiente

As credenciais do Firebase são armazenadas em um arquivo `.env` (não versionado no Git). O Expo expõe automaticamente variáveis com o prefixo `EXPO_PUBLIC_` para o código da aplicação via `process.env`. Um arquivo `.env.example` com as chaves (sem valores) é versionado para referência.

---

## 4. Identidade Visual

- **Cor primária:** `#00695C` (verde-teal) — remete ao contexto de saúde pública sem ser o azul genérico
- **Cor primária escura:** `#004D40`
- **Cor de fundo de input em foco:** `#E0F2F1`
- **Identidade textual:** sem logo, apenas tipografia — "MONITORA ESF" em fonte bold com espaçamento de letras aumentado
- **Tela de login:** header teal (38% da altura) + card branco com cantos arredondados (62%)

---

## 5. Ferramentas de Desenvolvimento

| Ferramenta | Uso |
|---|---|
| **VS Code** | Editor de código |
| **Claude Code** | Assistente de IA para desenvolvimento |
| **Expo Go** | Teste em dispositivo físico via QR Code |
| **Firebase Console** | Gerenciamento de Auth e Firestore |
| **Git** | Controle de versão (commits no padrão Conventional Commits) |
| **npm** | Gerenciador de pacotes |

---

## 6. Padrão de Commits

Projeto utiliza **Conventional Commits** em inglês:

| Prefixo | Uso |
|---|---|
| `feat:` | nova funcionalidade |
| `fix:` | correção de bug |
| `chore:` | configuração, dependências, sem impacto no código de produção |
| `refactor:` | refatoração sem mudança de comportamento |
| `docs:` | documentação |

---

## 7. Histórico de Implementação

| # | Commit | O que foi feito |
|---|---|---|
| 1 | `Initial commit` | Projeto Expo criado |
| 2 | `chore: add firebase and async-storage dependencies` | Instalação do Firebase e AsyncStorage |
| 3 | `feat: add firebase services, auth functions, and data types` | Configuração do Firebase, serviços de autenticação e tipos TypeScript |
| 4 | `feat: restructure navigation with auth guard and protected routes` | Navegação com grupos `(auth)` e `(app)`, guarda de autenticação |
| 5 | `chore: rename project to Monitora ESF` | Renomeação do projeto |
| 6 | `feat: add Logo and InputField reusable components` | Componentes reutilizáveis |
| 7 | `feat: redesign login screen, add name field on register, show agent name on dashboard` | Redesign da tela de login, campo de nome no cadastro |
| 8 | `feat: replace primary color with teal and remove logo in favor of typography` | Identidade visual final |
| 9 | `feat: add patient Firestore service and real-time hook` | Serviço de CRUD de pacientes e hook com `onSnapshot` |
| 10 | `feat: implement patient CRUD with list, search, and identification form` | Dashboard com lista/busca, formulário de identificação conectado ao Firestore |
| 11 | `feat: add clinical alert constants and NumericField component` | Limites clínicos configuráveis e campo numérico reutilizável com unidade |
| 12 | `feat: add measurement Firestore service and real-time hooks` | Serviço de aferições e hooks `usePaciente` / `useAfericoes` |
| 13 | `feat: add patient detail screen with measurement history and alert indicators` | Tela de detalhes com histórico e indicadores visuais de nível clínico |
| 14 | `feat: add HAS and diabetes measurement forms with inline clinical alerts` | Formulários de aferição com feedback clínico em tempo real |
| 15 | `feat: wire full navigation flow from identification to measurement forms` | Fluxo completo: identificação → detalhes → formulários de aferição |
| 16 | `feat: add patient edit and delete` | Edição de nome e condições via bottom sheet modal; exclusão com confirmação via Alert nativo |
| 17 | `feat: add measurement edit and delete` | Edição e exclusão de aferições individuais diretamente no histórico do paciente |

---

### Decisões técnicas relevantes

**SUS como ID do documento no Firestore:** o número do SUS é único por cidadão brasileiro, tornando-o um identificador natural. Usar o SUS como ID evita duplicatas sem necessidade de validação adicional e simplifica consultas.

**`onSnapshot` para lista de pacientes:** a lista do dashboard usa um listener em tempo real (`onSnapshot`) em vez de uma consulta única. Isso significa que qualquer novo paciente cadastrado por outro agente aparece automaticamente na lista, sem necessidade de recarregar a tela.

**Merge no `setDoc`:** ao identificar um paciente que já existe, o sistema atualiza apenas as condições e o `updatedAt`, preservando o nome e o histórico de aferições. Isso evita sobrescrever dados importantes por engano.

**Alertas clínicos inline:** os formulários de HAS e Diabetes calculam e exibem um alerta colorido em tempo real conforme o usuário digita os valores, antes mesmo de salvar. Os limites seguem referências clínicas da hipertensão (JNC/ESC) e diabetes (SBD/ADA): sistólica ≥ 130 = elevada, ≥ 180 = crise; glicemia em jejum ≥ 126 = alterada, ≥ 300 = crítica.

**Fluxo de navegação pós-identificação:** após salvar o paciente em `identificar.tsx`, o app navega diretamente para a tela de detalhes daquele paciente (`router.replace`), evitando que o usuário volte para o formulário de identificação com o botão de retorno.

**Edição e exclusão de pacientes:** a edição abre um bottom sheet modal (componente `Modal` do React Native com `animationType="slide"`) sobreposto à tela de detalhes, sem criar uma nova rota. Permite alterar nome e condições; o SUS não é editável por ser o ID do documento no Firestore. A exclusão usa `Alert.alert` nativo com ação destrutiva — o documento é removido do Firestore e o app retorna ao dashboard via `router.replace`, impedindo navegação de volta para uma tela de paciente inexistente.

---

*Este documento é atualizado a cada nova funcionalidade implementada.*

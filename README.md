<h1 align="center">Monitora ESF</h1>

<p align="center">
  Aplicativo mobile para agentes de saúde registrarem aferições de pacientes com Hipertensão (HAS) e Diabetes no contexto da Estratégia de Saúde da Família.
</p>

<p align="center">
  <img alt="License" src="https://img.shields.io/static/v1?label=license&message=MIT&color=00695C&labelColor=000000">
  <img alt="Expo SDK" src="https://img.shields.io/static/v1?label=expo&message=SDK+54&color=00695C&labelColor=000000">
  <img alt="React Native" src="https://img.shields.io/static/v1?label=react+native&message=0.79&color=00695C&labelColor=000000">
</p>

## 🚀 Tecnologias

Este projeto foi desenvolvido utilizando as seguintes tecnologias e bibliotecas:

### Mobile & UI:

- **React Native** — Framework principal para desenvolvimento mobile multiplataforma (Android e iOS).
- **Expo SDK 54** — Plataforma sobre o React Native que simplifica o ambiente de desenvolvimento e build.
- **Expo Router v6** — Navegação baseada em arquivos (file-based routing), similar ao Next.js.
- **TypeScript** — Superset do JavaScript com tipagem estática para maior segurança do código.
- **@expo/vector-icons (Ionicons)** — Biblioteca de ícones.
- **react-native-safe-area-context** — Componente SafeAreaView que respeita notch e Dynamic Island.

### Backend & Dados:

- **Firebase Authentication** — Autenticação dos agentes de saúde com e-mail e senha.
- **Cloud Firestore** — Banco de dados NoSQL em nuvem para armazenamento de pacientes e aferições.
- **@react-native-async-storage/async-storage** — Persistência local da sessão do Firebase entre fechamentos do app.

## 💻 Projeto

O **Monitora ESF** é uma evolução de um sistema web preexistente que armazenava dados apenas no `localStorage` do navegador. O app resolve as limitações do sistema original com autenticação, armazenamento em nuvem e acesso de qualquer dispositivo.

**Usuário do app:** agente de saúde — não o paciente. O agente visita domicílios e registra as aferições pelo aplicativo durante ou após as visitas.

### Principais Funcionalidades:

- **Autenticação de Agentes**: Cadastro e login com e-mail e senha. O nome do agente é salvo no perfil Firebase e exibido no dashboard.
- **Dashboard de Pacientes**: Lista em tempo real de todos os pacientes cadastrados, com busca por nome ou número do SUS.
- **Identificação de Pacientes**: Cadastro com nome completo, número do SUS (15 dígitos) e condições em tratamento (HAS e/ou Diabetes). O número do SUS é usado como ID único no Firestore.
- **Aferição HAS**: Registro de pressão sistólica, diastólica e batimentos cardíacos, com alerta clínico em tempo real conforme os valores são digitados.
- **Aferição Diabetes**: Registro de glicemia em jejum, pré-prandial, pós-prandial e hemoglobina glicada (HbA1c), com alerta clínico em tempo real.
- **Histórico por Paciente**: Tela de detalhes com todas as aferições anteriores e indicadores visuais de nível clínico (normal, atenção, crítico).
- **Dados em Tempo Real**: Atualizações instantâneas via `onSnapshot` — pacientes cadastrados por outros agentes aparecem automaticamente na lista.

### Alertas Clínicos:

| Condição | Referência | Nível |
|---|---|---|
| Sistólica ≥ 180 mmHg ou Diastólica ≥ 120 mmHg | JNC/ESC | Crítico — Crise hipertensiva |
| Sistólica ≥ 130 mmHg ou Diastólica ≥ 80 mmHg | JNC/ESC | Atenção — Pressão elevada |
| Glicemia em jejum ≥ 300 mg/dL | SBD/ADA | Crítico |
| Glicemia em jejum ≥ 126 mg/dL | SBD/ADA | Atenção — Alterada |
| Glicemia pós-prandial ≥ 200 mg/dL | SBD/ADA | Atenção — Alterada |

## 💻 Como Rodar o Projeto

Para iniciar a aplicação em seu ambiente local, siga os passos abaixo:

### Pré-requisitos:

- Node.js (versão 18 ou superior)
- npm
- Expo Go instalado no dispositivo físico (Android ou iOS) **ou** emulador configurado

### Passo a passo:

1. **Clone este repositório:**

```bash
git clone https://github.com/seu-usuario/monitora-esf.git
```

2. **Navegue até o diretório do projeto:**

```bash
cd monitora-esf
```

3. **Instale as dependências:**

```bash
npm install
```

4. **Crie um arquivo `.env` na raiz do projeto e configure suas variáveis do Firebase. Use o arquivo `.env.example` como modelo:**

```bash
cp .env.example .env
```

As variáveis necessárias são as credenciais do seu projeto Firebase (`EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, etc.).

5. **Inicie o servidor de desenvolvimento:**

```bash
npx expo start
```

6. **Abra o app:**
   - **Dispositivo físico:** escaneie o QR Code com o aplicativo **Expo Go**
   - **Emulador Android:** pressione `a`
   - **Simulador iOS:** pressione `i`

## :memo: Licença

Esse projeto está sob a licença MIT.

---

<p align="center">Feito por Pedro Douglas G. Queiroz 👋</p>

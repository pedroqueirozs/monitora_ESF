# Monitora ESF — Contexto do Projeto

## O que é

App mobile desenvolvido como projeto acadêmico (disciplina de Inclusão e Acessibilidade Digital). É uma evolução de um site existente que coleta dados de pacientes com Hipertensão (HAS) e Diabetes no contexto da Estratégia de Saúde da Família (ESF).

O site original: https://monitoraglicemiaehas.netlify.app/
— Usa localStorage, sem backend, sem autenticação. O app é a versão profissional com Firebase.

**Usuário do app:** agente de saúde (não o paciente). O agente visita pacientes e registra as aferições pelo app.

## Stack

- **React Native** com **Expo SDK 54** (new architecture ativada)
- **Expo Router v6** para navegação (file-based routing)
- **Firebase**: Auth (e-mail/senha) + Firestore
- **TypeScript** strict
- `@react-native-async-storage/async-storage` — persistência da sessão Firebase
- `@expo/vector-icons` (Ionicons, MaterialCommunityIcons) — ícones

## Identidade visual

- **Cor primária:** `#00695C` (verde-teal)
- **Cor primária escura:** `#004D40`
- **Cor primária clara:** `#E0F2F1` (fundo de input em foco)
- **Fundo geral:** `#F5F7F6`
- **Sem logo** — identidade feita só com tipografia: "MONITORA ESF" bold, letra espaçada
- Arquivo de tema: `constants/theme.ts`

## Estrutura de pastas

```
app/
  _layout.tsx              ← Root: AuthProvider + auth guard (redireciona conforme sessão)
  (auth)/
    _layout.tsx
    login.tsx              ← Login e cadastro do agente (toggle na mesma tela)
  (app)/
    _layout.tsx
    dashboard.tsx          ← Lista de pacientes (placeholder — FAB abre identificar)
    identificar.tsx        ← Identificação/cadastro do paciente (Nome, SUS, condições)

components/
  InputField.tsx           ← Input reutilizável com ícone Ionicons e estado de foco

context/
  AuthContext.tsx          ← AuthProvider + useAuth hook (user, loading)

services/
  firebase.ts             ← initializeApp, auth (com AsyncStorage persistence), db
  auth.ts                 ← login(), registerWithName(), logout()

types/
  agente.ts               ← type Agente
  paciente.ts             ← type Paciente, Condicao
  afericao.ts             ← type AfericaoHAS, AfericaoDiabetes, Afericao (union)

constants/
  theme.ts                ← Colors (primary, background, error, etc.)
```

## Firestore — modelagem planejada

```
/pacientes/{sus}           ← SUS é o ID do documento (garante unicidade)
  nome, sus, condicoes[], agenteCriadorId, criadoEm, updatedAt

/pacientes/{sus}/aferições/{id}
  tipo: 'HAS' | 'DIABETES'
  data, agenteId, observacoes
  // HAS: sistolica, diastolica, bpm
  // Diabetes: jejum, prePrandial, posPrandial, hba1c
```

## Firebase — projeto

- Nome: **Monitora ESF**
- Project ID: `monitora-esf`
- Auth: e-mail/senha ativado
- Firestore: região `southamerica-east1`, modo teste
- Config via variáveis `EXPO_PUBLIC_*` no arquivo `.env` (gitignored)
- Exemplo de variáveis em `.env.example`

## Fluxo de navegação atual

```
App abre
  └─ sem sessão  →  (auth)/login   [login ou cadastro do agente]
  └─ com sessão  →  (app)/dashboard
                       └─ FAB "+"  →  (app)/identificar  [identifica/cadastra paciente]
```

## O que falta implementar (próximos passos)

1. **CRUD de pacientes** — salvar no Firestore ao submeter `identificar.tsx`, listar no dashboard
2. **Formulário HAS** — `(app)/afericao/has.tsx`
3. **Formulário Diabetes** — `(app)/afericao/diabetes.tsx`
4. **Tela de detalhes do paciente** — `(app)/paciente/[id].tsx` com histórico e gráficos
5. **Alertas clínicos** — limites definidos em `constants/alertas.ts` (ainda não criado)
6. **Offline support** — habilitar persistência do Firestore
7. **Notificações push** — alertas de valores críticos

## Dados clínicos coletados

**HAS:** pressão sistólica (50–300 mmHg), diastólica (30–200 mmHg), batimentos (30–200 bpm), observações

**Diabetes:** glicemia em jejum, pré-prandial, pós-prandial (30–600 mg/dL), HbA1c (3–20%), observações

## Documentação técnica

O arquivo `docs/documentacao-tecnica.md` deve ser mantido atualizado a cada nova funcionalidade implementada. Ele é escrito em português e serve para o usuário apresentar/explicar o projeto. Sempre que uma nova biblioteca for adicionada, uma decisão de arquitetura for tomada ou uma funcionalidade relevante for concluída, atualizar esse arquivo.

## Convenções

- Commits em inglês, padrão conventional commits (`feat:`, `fix:`, `chore:`, `refactor:`)
- Sem comentários desnecessários no código
- Sem comentários explicando o que o código faz — só o porquê quando não óbvio
- Componentes reutilizáveis em `components/`
- Lógica de negócio e Firebase em `services/`

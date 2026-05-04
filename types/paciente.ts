export type Condicao = 'HAS' | 'DIABETES';

export type Paciente = {
  sus: string;
  nome: string;
  condicoes: Condicao[];
  agenteCriadorId: string;
  criadoEm: string;
  updatedAt: string;
};

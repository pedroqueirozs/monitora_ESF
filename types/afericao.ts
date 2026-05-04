type AfericaoBase = {
  id?: string;
  pacienteSus: string;
  agenteId: string;
  data: string;
  observacoes?: string;
};

export type AfericaoHAS = AfericaoBase & {
  tipo: 'HAS';
  sistolica: number;
  diastolica: number;
  bpm?: number;
};

export type AfericaoDiabetes = AfericaoBase & {
  tipo: 'DIABETES';
  jejum?: number;
  prePrandial?: number;
  posPrandial?: number;
  hba1c?: number;
};

export type Afericao = AfericaoHAS | AfericaoDiabetes;

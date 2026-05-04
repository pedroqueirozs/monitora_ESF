export type AlertaNivel = 'normal' | 'atencao' | 'critico';

export type Alerta = {
  nivel: AlertaNivel;
  texto: string;
};

export const alertaHAS = (sistolica: number, diastolica: number): Alerta => {
  if (sistolica >= 180 || diastolica >= 120)
    return { nivel: 'critico', texto: 'Crise hipertensiva — procure atendimento imediato' };
  if (sistolica >= 130 || diastolica >= 80)
    return { nivel: 'atencao', texto: 'Pressão arterial elevada' };
  return { nivel: 'normal', texto: 'Pressão arterial dentro do esperado' };
};

export const alertaGlicemia = (valor: number, tipo: 'jejum' | 'posPrandial'): Alerta => {
  if (valor >= 300)
    return { nivel: 'critico', texto: 'Glicemia muito elevada — atenção imediata' };
  if (tipo === 'jejum' && valor >= 126)
    return { nivel: 'atencao', texto: 'Glicemia em jejum alterada' };
  if (tipo === 'posPrandial' && valor >= 200)
    return { nivel: 'atencao', texto: 'Glicemia pós-prandial alterada' };
  return { nivel: 'normal', texto: 'Glicemia dentro do esperado' };
};

export const CORES_ALERTA: Record<AlertaNivel, { bg: string; text: string; border: string }> = {
  normal:  { bg: '#E8F5E9', text: '#2E7D32', border: '#A5D6A7' },
  atencao: { bg: '#FFF8E1', text: '#F57F17', border: '#FFE082' },
  critico: { bg: '#FFEBEE', text: '#C62828', border: '#EF9A9A' },
};

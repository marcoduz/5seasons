export interface BlocoZigueZague {
  id: string;
  titulo: string;
  texto: string;
  imagem: string;
}

export interface ConteudoExperiencia {
  pilares_titulo?: string;
  pilares?: { titulo: string; descricao: string }[];
  jornada_titulo?: string;
  jornada?: { etapa: string; descricao: string }[];
  perfil_titulo?: string;
  perfis?: { titulo: string; descricao: string }[];
  perfil_fechamento?: string;
}

export interface PaletaTema {
  id: string;
  nome: string;
  cor_primaria: string;
  cor_secundaria: string;
  cor_fundo: string;
  cor_texto: string;
  created_at?: string;
}

export interface Expedicao {
  id: string;
  nome: string;
  pais: string;
  tipo_destino: string;
  categorias: string[];
  descricao: string;
  fotos: string[];
  incluso: string[];
  nao_incluso: string[];
  observacoes: string[];
  created_at?: string;
  cor_primaria?: string;
  cor_secundaria?: string;
  cor_fundo?: string;
  cor_texto?: string;
  frase_destaque?: string;
  motivo_epoca_titulo?: string;
  motivo_epoca_texto?: string;
  blocos_ziguezague?: BlocoZigueZague[];
  conteudo_experiencia?: ConteudoExperiencia;
}

export type Moeda = 'BRL' | 'USD' | 'EUR';

export interface Pacote {
  id: string;
  nome: string;
  expedicao_id: string;
  data_inicio: string;
  data_fim: string;
  vagas: number;
  vagas_ocupadas: number;
  moeda?: Moeda;
  preco_compartilhado?: number | null;
  preco_triplo?: number | null;
  preco_duplo?: number | null;
  preco_single?: number | null;
  status: string;
  desconto_percentual: number;
  promocao_inicio?: string;
  promocao_fim?: string;
  lote_atual?: number;
  pacote_lotes?: PacoteLote[];
  created_at: string;
  oculto?: boolean;
}

export interface Roteiro {
  id: string;
  expedicao_id: string;
  dia: number;
  titulo: string;
  descricao: string;
  imagens?: string[];
  created_at: string;
}

export interface Reserva {
  id: string;
  pacote_id: string;
  cliente_id: string;
  valor_pago: number;
  forma_pagamento?: string;
  status: string;
  observacoes?: string;
  created_at: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email?: string;
  telefone: string;
  instagram?: string;
  data_nascimento?: string;
  cpf?: string;
  passaporte?: string;
  contato_emergencia?: string;
  observacoes?: string;
  aceita_ofertas: boolean;
  created_at: string;
}

export interface PacoteLote {
  id: string;
  pacote_id: string;
  lote_numero: number;
  preco_compartilhado?: number | null;
  preco_triplo?: number | null;
  preco_duplo?: number | null;
  preco_single?: number | null;
  vagas_gatilho: number;
}
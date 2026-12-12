// src/utils/precos.ts
import type { Moeda } from '@/types';

export type TipoAcomodacao = 'compartilhado' | 'triplo' | 'duplo' | 'single';

export interface CamposPreco {
  preco_compartilhado?: number | string | null;
  preco_triplo?: number | string | null;
  preco_duplo?: number | string | null;
  preco_single?: number | string | null;
}

export interface PacoteComPrecos extends CamposPreco {
  moeda?: Moeda | string | null;
  lote_atual?: number | null;
  pacote_lotes?: (CamposPreco & { lote_numero: number })[];
}

export interface OpcaoAcomodacao {
  tipo: TipoAcomodacao;
  label: string;
  descricao: string;
  preco: number;
}

export interface Cotacoes {
  usdBrl: number | null;
  eurBrl: number | null;
}

export const MOEDAS_OPCOES: { value: Moeda; label: string; simbolo: string }[] = [
  { value: 'BRL', label: 'Real (R$)', simbolo: 'R$' },
  { value: 'EUR', label: 'Euro (€)', simbolo: '€' },
  { value: 'USD', label: 'Dólar (US$)', simbolo: 'US$' },
];

export const ORDEM_ACOMODACOES: {
  tipo: TipoAcomodacao;
  campo: keyof CamposPreco;
  label: string;
  descricao: string;
}[] = [
  {
    tipo: 'compartilhado',
    campo: 'preco_compartilhado',
    label: 'Compartilhado',
    descricao: 'Quarto compartilhado com 4 ou mais pessoas, conferir disponibilidade.',
  },
  {
    tipo: 'triplo',
    campo: 'preco_triplo',
    label: 'Triplo',
    descricao: 'Quarto compartilhado em três pessoas.',
  },
  {
    tipo: 'duplo',
    campo: 'preco_duplo',
    label: 'Duplo',
    descricao: 'Quarto para duas pessoas.',
  },
  {
    tipo: 'single',
    campo: 'preco_single',
    label: 'Single',
    descricao: 'Quarto individual.',
  },
];

export function normalizarMoeda(moeda?: string | null): Moeda {
  if (moeda === 'EUR' || moeda === 'USD' || moeda === 'BRL') return moeda;
  return 'BRL';
}

export function obterSimboloMoeda(moeda?: string | null): string {
  const m = normalizarMoeda(moeda);
  return MOEDAS_OPCOES.find((opt) => opt.value === m)?.simbolo || 'R$';
}

function extrairNumeroValido(valor: number | string | null | undefined): number {
  if (valor === null || valor === undefined || valor === '') return 0;
  const num = Number(valor);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function obterOpcoesAcomodacao(pacote: PacoteComPrecos | null | undefined): OpcaoAcomodacao[] {
  if (!pacote) return [];

  const loteAtualInfo =
    pacote.pacote_lotes?.find((l) => l.lote_numero === pacote.lote_atual) ||
    pacote.pacote_lotes?.[0];

  const loteTemAlgumPreco =
    Boolean(loteAtualInfo) &&
    ORDEM_ACOMODACOES.some((cfg) => extrairNumeroValido(loteAtualInfo?.[cfg.campo]) > 0);

  const fonte = loteTemAlgumPreco ? loteAtualInfo! : pacote;

  const opcoes: OpcaoAcomodacao[] = [];

  for (const cfg of ORDEM_ACOMODACOES) {
    const preco = extrairNumeroValido(fonte[cfg.campo]);
    if (preco > 0) {
      opcoes.push({
        tipo: cfg.tipo,
        label: cfg.label,
        descricao: cfg.descricao,
        preco,
      });
    }
  }

  return opcoes;
}

export function obterPrecoPrioritario(pacote: PacoteComPrecos | null | undefined): OpcaoAcomodacao | null {
  const opcoes = obterOpcoesAcomodacao(pacote);
  return opcoes[0] || null;
}

export function formatarMoedaBRL(valor: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

export function formatarMoedaUSD(valor: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(valor);
}

export function formatarMoedaEUR(valor: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(valor);
}

export function formatarMoeda(valor: number, moeda?: string | null): string {
  const m = normalizarMoeda(moeda);
  if (m === 'EUR') return formatarMoedaEUR(valor);
  if (m === 'USD') return formatarMoedaUSD(valor);
  return formatarMoedaBRL(valor);
}

/**
 * Retorna os valores convertidos formatados (ex: ["≈ R$ 24.500,00", "≈ $4,200.00"]),
 * sempre priorizando BRL quando a moeda original for estrangeira.
 */
export function obterValoresConvertidos(
  valor: number,
  moedaOriginal: string | null | undefined,
  cotacoes: Cotacoes
): string[] {
  if (!valor || valor <= 0) return [];

  const moeda = normalizarMoeda(moedaOriginal);
  const { usdBrl, eurBrl } = cotacoes;
  const resultados: string[] = [];

  if (moeda === 'BRL') {
    if (eurBrl) resultados.push(`≈ ${formatarMoedaEUR(valor / eurBrl)}`);
    if (usdBrl) resultados.push(`≈ ${formatarMoedaUSD(valor / usdBrl)}`);
    return resultados;
  }

  if (moeda === 'EUR') {
    if (eurBrl) {
      const emReais = valor * eurBrl;
      resultados.push(`≈ ${formatarMoedaBRL(emReais)}`);
      if (usdBrl) resultados.push(`≈ ${formatarMoedaUSD(emReais / usdBrl)}`);
    }
    return resultados;
  }

  // USD
  if (usdBrl) {
    const emReais = valor * usdBrl;
    resultados.push(`≈ ${formatarMoedaBRL(emReais)}`);
    if (eurBrl) resultados.push(`≈ ${formatarMoedaEUR(emReais / eurBrl)}`);
  }
  return resultados;
}
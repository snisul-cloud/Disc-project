import { QUESTIONS } from '../data/questions';
import type { DiscResult, DiscScores, DiscType } from '../types';

const TYPES: DiscType[] = ['D', 'I', 'S', 'C'];

function itemScore(answer: number, scoring: 'normal' | 'reverse'): number {
  return scoring === 'reverse' ? 6 - answer : answer;
}

/** 원점수 6~30 → 환산 0~100 (반올림) */
export function toScaled(raw: number): number {
  return Math.round(((raw - 6) / 24) * 100);
}

export function calculateResult(answers: number[]): DiscResult {
  if (answers.length !== QUESTIONS.length) {
    throw new Error('모든 문항에 응답해야 합니다.');
  }

  const rawScores: DiscScores = { D: 0, I: 0, S: 0, C: 0 };

  QUESTIONS.forEach((q, idx) => {
    const value = answers[idx];
    if (value < 1 || value > 5) {
      throw new Error(`문항 ${q.id} 응답이 올바르지 않습니다.`);
    }
    rawScores[q.type] += itemScore(value, q.scoring);
  });

  const scores: DiscScores = {
    D: toScaled(rawScores.D),
    I: toScaled(rawScores.I),
    S: toScaled(rawScores.S),
    C: toScaled(rawScores.C),
  };

  const ranked = [...TYPES].sort((a, b) => scores[b] - scores[a] || a.localeCompare(b));
  const primary = ranked[0];
  const secondary = ranked[1];
  const isMixed = scores[primary] - scores[secondary] <= 5;
  const label = isMixed ? `${primary}·${secondary} 혼합형` : `${primary} ${typeName(primary)}`;

  return { scores, rawScores, primary, secondary, isMixed, label };
}

function typeName(type: DiscType): string {
  const map: Record<DiscType, string> = {
    D: '주도형',
    I: '사교형',
    S: '안정형',
    C: '신중형',
  };
  return map[type];
}

export function displayLabel(primary: DiscType, secondary: DiscType, isMixed: boolean): string {
  return isMixed ? `${primary}·${secondary} 혼합형` : `${primary} ${typeName(primary)}`;
}

export function formatMixedName(
  name: string,
  primary: DiscType,
  secondary: DiscType,
  isMixed: boolean,
): string {
  return isMixed ? `${name}·${primary}${secondary}` : name;
}

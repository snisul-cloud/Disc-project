export type DiscType = 'D' | 'I' | 'S' | 'C';

export type ScoringMode = 'normal' | 'reverse';

export interface Question {
  id: number;
  type: DiscType;
  text: string;
  scoring: ScoringMode;
}

export interface DiscScores {
  D: number;
  I: number;
  S: number;
  C: number;
}

export interface DiscResult {
  scores: DiscScores;
  rawScores: DiscScores;
  primary: DiscType;
  secondary: DiscType;
  isMixed: boolean;
  label: string;
}

export type NameDisplayMode = 'open' | 'alias' | 'hidden';

export interface GroupInfo {
  id: string;
  code: string;
  adminCode: string;
  targetCount: number;
  nameDisplayMode: NameDisplayMode;
}

export interface Participant {
  id: string;
  groupId: string;
  displayName: string;
  teamName: string;
  scores: DiscScores;
  primaryType: DiscType;
  secondaryType: DiscType;
  isMixed: boolean;
  answers: number[];
  completedAt: string;
}

export interface SessionState {
  groupCode: string;
  groupId?: string;
  displayName: string;
  teamName?: string;
  participantId?: string;
  consented: boolean;
}

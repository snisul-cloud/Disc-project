export const TEAM_OPTIONS = [
  '경영기획팀',
  '재무회계팀',
  '피플&컬처팀',
  '신사업개발팀',
  '디지털사업팀',
  '신성장사업센터',
  '경영기획실',
] as const;

export type TeamName = (typeof TEAM_OPTIONS)[number];

export function isTeamName(value: string): value is TeamName {
  return (TEAM_OPTIONS as readonly string[]).includes(value);
}

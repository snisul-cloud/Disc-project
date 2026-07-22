import { env } from './env';
import { calculateResult } from './scoring';
import { isSupabaseConfigured, supabase } from './supabase';
import { TEAM_OPTIONS } from '../data/teams';
import type {
  DiscScores,
  DiscType,
  GroupInfo,
  NameDisplayMode,
  Participant,
} from '../types';

const DEMO_KEY = 'disc-team-demo-v2';
const DEFAULT_GROUP = env.defaultGroupCode;
const DEFAULT_ADMIN = env.defaultAdminCode;
const TARGET_COUNT = env.targetCount;

interface DemoDb {
  groups: GroupInfo[];
  participants: Participant[];
}

function emptyDemo(): DemoDb {
  return {
    groups: [
      {
        id: 'demo-group-1',
        code: DEFAULT_GROUP,
        adminCode: DEFAULT_ADMIN,
        targetCount: TARGET_COUNT,
        nameDisplayMode: 'open',
      },
    ],
    participants: seedParticipants('demo-group-1'),
  };
}

function seedParticipants(groupId: string): Participant[] {
  const samples: Array<{
    name: string;
    teamName: string;
    scores: DiscScores;
    primary: DiscType;
    secondary: DiscType;
    mixed: boolean;
  }> = [
    {
      name: '김민준',
      teamName: TEAM_OPTIONS[0],
      scores: { D: 78, I: 72, S: 40, C: 35 },
      primary: 'D',
      secondary: 'I',
      mixed: true,
    },
    {
      name: '이서연',
      teamName: TEAM_OPTIONS[2],
      scores: { D: 30, I: 82, S: 55, C: 42 },
      primary: 'I',
      secondary: 'S',
      mixed: false,
    },
    {
      name: '박지훈',
      teamName: TEAM_OPTIONS[1],
      scores: { D: 25, I: 38, S: 88, C: 60 },
      primary: 'S',
      secondary: 'C',
      mixed: false,
    },
    {
      name: '최유진',
      teamName: TEAM_OPTIONS[4],
      scores: { D: 40, I: 28, S: 52, C: 90 },
      primary: 'C',
      secondary: 'S',
      mixed: false,
    },
    {
      name: '정하늘',
      teamName: TEAM_OPTIONS[3],
      scores: { D: 85, I: 45, S: 32, C: 50 },
      primary: 'D',
      secondary: 'C',
      mixed: false,
    },
    {
      name: '한소희',
      teamName: TEAM_OPTIONS[2],
      scores: { D: 48, I: 70, S: 66, C: 40 },
      primary: 'I',
      secondary: 'S',
      mixed: true,
    },
    {
      name: '오준서',
      teamName: TEAM_OPTIONS[5],
      scores: { D: 55, I: 42, S: 35, C: 80 },
      primary: 'C',
      secondary: 'D',
      mixed: false,
    },
    {
      name: '윤다은',
      teamName: TEAM_OPTIONS[6],
      scores: { D: 20, I: 50, S: 75, C: 58 },
      primary: 'S',
      secondary: 'C',
      mixed: false,
    },
  ];

  return samples.map((s, i) => ({
    id: `seed-${i + 1}`,
    groupId,
    displayName: s.name,
    teamName: s.teamName,
    scores: s.scores,
    primaryType: s.primary,
    secondaryType: s.secondary,
    isMixed: s.mixed,
    answers: Array(24).fill(3),
    completedAt: new Date(Date.now() - i * 3600_000).toISOString(),
  }));
}

function readDemo(): DemoDb {
  const raw = localStorage.getItem(DEMO_KEY);
  if (!raw) {
    const db = emptyDemo();
    writeDemo(db);
    return db;
  }
  return JSON.parse(raw) as DemoDb;
}

function writeDemo(db: DemoDb) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(db));
}

function mapParticipant(row: Record<string, unknown>): Participant {
  return {
    id: String(row.id),
    groupId: String(row.group_id),
    displayName: String(row.display_name),
    teamName: String(row.team_name ?? ''),
    scores: {
      D: Number(row.score_d),
      I: Number(row.score_i),
      S: Number(row.score_s),
      C: Number(row.score_c),
    },
    primaryType: row.primary_type as DiscType,
    secondaryType: row.secondary_type as DiscType,
    isMixed: Boolean(row.is_mixed),
    answers: (row.answers as number[]) || [],
    completedAt: String(row.completed_at),
  };
}

function mapGroup(row: Record<string, unknown>): GroupInfo {
  return {
    id: String(row.id),
    code: String(row.code),
    adminCode: String(row.admin_code),
    targetCount: Number(row.target_count),
    nameDisplayMode: row.name_display_mode as NameDisplayMode,
  };
}

export function usingDemoStore(): boolean {
  return !isSupabaseConfigured;
}

/** PostgREST errors are plain objects, not always `instanceof Error`. */
function throwStoreError(error: { message?: string; code?: string } | null): never {
  const code = error?.code ?? '';
  const message = error?.message ?? '';

  if (
    code === 'PGRST204' ||
    code === '42703' ||
    message.includes("team_name") && (message.includes('does not exist') || message.includes('schema cache'))
  ) {
    throw new Error(
      'Supabase participants 테이블에 team_name 컬럼이 없습니다. SQL Editor에서 supabase/add-team-name.sql을 실행한 뒤 다시 시도해 주세요.',
    );
  }

  if (code === 'PGRST205' || (message.includes('schema cache') && message.includes('table'))) {
    throw new Error(
      'Supabase에 groups/participants 테이블이 없습니다. Dashboard SQL Editor에서 supabase/schema.sql을 실행한 뒤 다시 시도해 주세요.',
    );
  }

  if (code === '42501' || message.includes('permission denied')) {
    throw new Error(
      'Supabase 테이블 권한이 없습니다. SQL Editor에서 supabase/fix-grants.sql을 실행해 주세요.',
    );
  }

  throw new Error(message || '요청에 실패했습니다.');
}

export async function getGroupByCode(code: string): Promise<GroupInfo | null> {
  const normalized = code.trim().toUpperCase();

  if (usingDemoStore()) {
    return readDemo().groups.find((g) => g.code.toUpperCase() === normalized) ?? null;
  }

  const { data, error } = await supabase!
    .from('groups')
    .select('*')
    .ilike('code', normalized)
    .maybeSingle();

  if (error) throwStoreError(error);
  return data ? mapGroup(data) : null;
}

export async function ensureGroup(code: string): Promise<GroupInfo> {
  const existing = await getGroupByCode(code);
  if (existing) return existing;

  const normalized = code.trim().toUpperCase();

  if (usingDemoStore()) {
    const db = readDemo();
    const group: GroupInfo = {
      id: crypto.randomUUID(),
      code: normalized,
      adminCode: DEFAULT_ADMIN,
      targetCount: TARGET_COUNT,
      nameDisplayMode: 'open',
    };
    db.groups.push(group);
    writeDemo(db);
    return group;
  }

  const { data, error } = await supabase!
    .from('groups')
    .insert({
      code: normalized,
      admin_code: DEFAULT_ADMIN,
      target_count: TARGET_COUNT,
    })
    .select('*')
    .single();

  if (error) throwStoreError(error);
  return mapGroup(data);
}

export async function verifyAdmin(groupCode: string, adminCode: string): Promise<GroupInfo | null> {
  const group = await getGroupByCode(groupCode);
  if (!group) return null;
  return group.adminCode === adminCode.trim() ? group : null;
}

export async function isNameTaken(groupId: string, name: string): Promise<boolean> {
  const normalized = name.trim();

  if (usingDemoStore()) {
    return readDemo().participants.some(
      (p) => p.groupId === groupId && p.displayName === normalized,
    );
  }

  const { data, error } = await supabase!
    .from('participants')
    .select('id')
    .eq('group_id', groupId)
    .eq('display_name', normalized)
    .maybeSingle();

  if (error) throwStoreError(error);
  return Boolean(data);
}

export async function getParticipantByName(
  groupId: string,
  name: string,
): Promise<Participant | null> {
  const normalized = name.trim();

  if (usingDemoStore()) {
    return (
      readDemo().participants.find(
        (p) => p.groupId === groupId && p.displayName === normalized,
      ) ?? null
    );
  }

  const { data, error } = await supabase!
    .from('participants')
    .select('*')
    .eq('group_id', groupId)
    .eq('display_name', normalized)
    .maybeSingle();

  if (error) throwStoreError(error);
  return data ? mapParticipant(data) : null;
}

export async function submitParticipant(input: {
  groupId: string;
  displayName: string;
  teamName: string;
  answers: number[];
}): Promise<Participant> {
  const name = input.displayName.trim();
  const teamName = input.teamName.trim();
  if (!teamName) {
    throw new Error('팀명을 선택해 주세요.');
  }
  if (await isNameTaken(input.groupId, name)) {
    throw new Error('같은 그룹에 이미 같은 이름이 있습니다. 표시명을 바꿔 주세요.');
  }

  const result = calculateResult(input.answers);
  const completedAt = new Date().toISOString();

  if (usingDemoStore()) {
    const db = readDemo();
    const participant: Participant = {
      id: crypto.randomUUID(),
      groupId: input.groupId,
      displayName: name,
      teamName,
      scores: result.scores,
      primaryType: result.primary,
      secondaryType: result.secondary,
      isMixed: result.isMixed,
      answers: input.answers,
      completedAt,
    };
    db.participants.push(participant);
    writeDemo(db);
    return participant;
  }

  const { data, error } = await supabase!
    .from('participants')
    .insert({
      group_id: input.groupId,
      display_name: name,
      team_name: teamName,
      score_d: result.scores.D,
      score_i: result.scores.I,
      score_s: result.scores.S,
      score_c: result.scores.C,
      primary_type: result.primary,
      secondary_type: result.secondary,
      is_mixed: result.isMixed,
      answers: input.answers,
      completed_at: completedAt,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('같은 그룹에 이미 같은 이름이 있습니다. 표시명을 바꿔 주세요.');
    }
    throwStoreError(error);
  }

  return mapParticipant(data);
}

export async function listParticipants(groupId: string): Promise<Participant[]> {
  if (usingDemoStore()) {
    return readDemo()
      .participants.filter((p) => p.groupId === groupId)
      .sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  }

  const { data, error } = await supabase!
    .from('participants')
    .select('*')
    .eq('group_id', groupId)
    .order('completed_at', { ascending: true });

  if (error) throwStoreError(error);
  return (data || []).map(mapParticipant);
}

export async function updateNameDisplayMode(
  groupId: string,
  mode: NameDisplayMode,
): Promise<void> {
  if (usingDemoStore()) {
    const db = readDemo();
    const group = db.groups.find((g) => g.id === groupId);
    if (group) group.nameDisplayMode = mode;
    writeDemo(db);
    return;
  }

  const { error } = await supabase!
    .from('groups')
    .update({ name_display_mode: mode })
    .eq('id', groupId);

  if (error) throwStoreError(error);
}

export async function renameParticipant(
  participantId: string,
  newName: string,
): Promise<void> {
  const name = newName.trim();
  if (!name) throw new Error('이름을 입력해 주세요.');

  if (usingDemoStore()) {
    const db = readDemo();
    const target = db.participants.find((p) => p.id === participantId);
    if (!target) throw new Error('참여자를 찾을 수 없습니다.');
    if (
      db.participants.some(
        (p) => p.groupId === target.groupId && p.id !== participantId && p.displayName === name,
      )
    ) {
      throw new Error('같은 그룹에 이미 같은 이름이 있습니다.');
    }
    target.displayName = name;
    writeDemo(db);
    return;
  }

  const { error } = await supabase!
    .from('participants')
    .update({ display_name: name })
    .eq('id', participantId);

  if (error) {
    if (error.code === '23505') throw new Error('같은 그룹에 이미 같은 이름이 있습니다.');
    throwStoreError(error);
  }
}

export async function deleteParticipant(participantId: string): Promise<void> {
  if (usingDemoStore()) {
    const db = readDemo();
    db.participants = db.participants.filter((p) => p.id !== participantId);
    writeDemo(db);
    return;
  }

  const { error } = await supabase!.from('participants').delete().eq('id', participantId);
  if (error) throwStoreError(error);
}

export async function resetGroupData(groupId: string): Promise<void> {
  if (usingDemoStore()) {
    const db = readDemo();
    db.participants = db.participants.filter((p) => p.groupId !== groupId);
    writeDemo(db);
    return;
  }

  const { error } = await supabase!.from('participants').delete().eq('group_id', groupId);
  if (error) throwStoreError(error);
}

export function participantsToCsv(participants: Participant[]): string {
  const header = [
    '이름',
    '팀명',
    'D',
    'I',
    'S',
    'C',
    '주유형',
    '보조유형',
    '혼합형',
    '완료시각',
  ];
  const rows = participants.map((p) => [
    p.displayName,
    p.teamName || '',
    String(p.scores.D),
    String(p.scores.I),
    String(p.scores.S),
    String(p.scores.C),
    p.primaryType,
    p.secondaryType,
    p.isMixed ? 'Y' : 'N',
    p.completedAt,
  ]);
  return [header, ...rows]
    .map((cols) => cols.map((c) => `"${c.replaceAll('"', '""')}"`).join(','))
    .join('\n');
}

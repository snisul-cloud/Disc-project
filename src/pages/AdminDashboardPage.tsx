import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Disclaimer } from '../components/Disclaimer';
import { DiscBarChart } from '../components/DiscBarChart';
import { TeamScatterPlot } from '../components/TeamScatterPlot';
import {
  ADMIN_GUIDE_SECTIONS,
  CONVERSATION_GUIDE,
  TYPE_META,
  TYPE_ORDER,
} from '../data/resultCopy';
import { clearAdminAuth, loadAdminAuth } from '../lib/session';
import {
  deleteParticipant,
  getGroupByCode,
  listParticipants,
  participantsToCsv,
  renameParticipant,
  resetGroupData,
  updateNameDisplayMode,
} from '../lib/store';
import { TEAM_OPTIONS } from '../data/teams';
import type { DiscType, GroupInfo, NameDisplayMode, Participant } from '../types';

export function AdminDashboardPage() {
  const auth = loadAdminAuth();
  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | DiscType | 'MIXED'>('ALL');
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [showScores, setShowScores] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<Participant | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const refresh = useCallback(async () => {
    if (!auth) return;
    setLoading(true);
    setError('');
    try {
      const g = await getGroupByCode(auth.groupCode);
      if (!g) throw new Error('그룹을 찾을 수 없습니다.');
      setGroup(g);
      const list = await listParticipants(g.id);
      setParticipants(list);
      setSelected((prev) => (prev ? list.find((p) => p.id === prev.id) ?? null : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const filtered = useMemo(() => {
    return participants.filter((p) => {
      if (typeFilter === 'MIXED' && !p.isMixed) return false;
      if (typeFilter !== 'ALL' && typeFilter !== 'MIXED' && p.primaryType !== typeFilter) {
        return false;
      }
      if (teamFilter !== 'ALL' && p.teamName !== teamFilter) return false;
      if (query.trim() && !p.displayName.includes(query.trim())) return false;
      return true;
    });
  }, [participants, typeFilter, teamFilter, query]);

  const typeCounts = useMemo(() => {
    const counts: Record<DiscType, number> = { D: 0, I: 0, S: 0, C: 0 };
    participants.forEach((p) => {
      counts[p.primaryType] += 1;
    });
    return counts;
  }, [participants]);

  const averages = useMemo(() => {
    if (!participants.length) return { D: 0, I: 0, S: 0, C: 0 };
    const sum = { D: 0, I: 0, S: 0, C: 0 };
    participants.forEach((p) => {
      sum.D += p.scores.D;
      sum.I += p.scores.I;
      sum.S += p.scores.S;
      sum.C += p.scores.C;
    });
    const n = participants.length;
    return {
      D: Math.round(sum.D / n),
      I: Math.round(sum.I / n),
      S: Math.round(sum.S / n),
      C: Math.round(sum.C / n),
    };
  }, [participants]);

  if (!auth) return <Navigate to="/admin" replace />;

  const target = group?.targetCount ?? 40;
  const done = participants.length;
  const remain = Math.max(target - done, 0);
  const rate = target ? Math.round((done / target) * 100) : 0;

  async function onModeChange(mode: NameDisplayMode) {
    if (!group) return;
    await updateNameDisplayMode(group.id, mode);
    setGroup({ ...group, nameDisplayMode: mode });
  }

  function downloadCsv() {
    const csv = participantsToCsv(participants);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${auth!.groupCode}-disc-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onReset() {
    if (!group) return;
    if (!window.confirm('이 그룹의 모든 응답을 삭제할까요?')) return;
    await resetGroupData(group.id);
    setSelected(null);
    await refresh();
  }

  async function onRename() {
    if (!selected || !renameValue.trim()) return;
    try {
      await renameParticipant(selected.id, renameValue.trim());
      setRenameValue('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '이름 변경 실패');
    }
  }

  async function onDeleteSelected() {
    if (!selected) return;
    if (!window.confirm(`${selected.displayName} 응답을 삭제(초기화)할까요?`)) return;
    await deleteParticipant(selected.id);
    setSelected(null);
    await refresh();
  }

  return (
    <main className="page page--admin">
      <header className="admin-header">
        <div>
          <p className="eyebrow">그룹 {auth.groupCode}</p>
          <h1>팀 DISC 분포도</h1>
          <p className="admin-note">
            4사분면(과업↔사람, 빠름↔느림)에 구성원을 배치합니다. 순위가 아닌 다양성 파악용입니다.
          </p>
        </div>
        <div className="admin-header__actions">
          <button type="button" className="btn btn--ghost" onClick={() => void refresh()}>
            새로고침
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              clearAdminAuth();
              window.location.href = '/admin';
            }}
          >
            로그아웃
          </button>
          <Link className="btn btn--ghost" to="/">
            참여자 화면
          </Link>
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      {loading && !group ? (
        <p>불러오는 중…</p>
      ) : (
        <>
          <section className="summary-strip">
            <div className="summary-card">
              <span>대상</span>
              <strong>{target}명</strong>
            </div>
            <div className="summary-card">
              <span>완료</span>
              <strong>{done}명</strong>
            </div>
            <div className="summary-card">
              <span>미완료</span>
              <strong>{remain}명</strong>
            </div>
            <div className="summary-card">
              <span>완료율</span>
              <strong>{rate}%</strong>
            </div>
            {TYPE_ORDER.map((t) => (
              <div key={t} className="summary-card">
                <span style={{ color: TYPE_META[t].color }}>{t}</span>
                <strong>{typeCounts[t]}명</strong>
              </div>
            ))}
          </section>

          <section className="avg-row">
            <h2>팀 평균 점수</h2>
            <DiscBarChart scores={averages} />
          </section>

          <section className="admin-toolbar">
            <div className="filters">
              <label>
                유형
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
                >
                  <option value="ALL">전체</option>
                  <option value="D">D</option>
                  <option value="I">I</option>
                  <option value="S">S</option>
                  <option value="C">C</option>
                  <option value="MIXED">혼합형</option>
                </select>
              </label>
              <label>
                팀명
                <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
                  <option value="ALL">전체</option>
                  {TEAM_OPTIONS.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                이름 검색
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="이름 일부"
                />
              </label>
              <label>
                이름 표시
                <select
                  value={group?.nameDisplayMode || 'open'}
                  onChange={(e) => void onModeChange(e.target.value as NameDisplayMode)}
                >
                  <option value="open">이름 공개</option>
                  <option value="alias">별칭</option>
                  <option value="hidden">이름 숨김</option>
                </select>
              </label>
            </div>
            <div className="toolbar-actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowScores((v) => !v)}
              >
                {showScores ? '이름만' : '이름+점수'}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))))}
              >
                축소
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(1))))}
              >
                확대
              </button>
              <button type="button" className="btn btn--ghost" onClick={downloadCsv}>
                CSV 다운로드
              </button>
              <button type="button" className="btn btn--danger" onClick={() => void onReset()}>
                데이터 초기화
              </button>
            </div>
          </section>

          <div className="admin-layout">
            <section className="admin-chart">
              <div className="mobile-summary">
                <p>
                  모바일에서는 요약만 표시합니다. 분포도는 PC·태블릿에서 확인해 주세요.
                </p>
                <ul>
                  {TYPE_ORDER.map((t) => (
                    <li key={t}>
                      <span style={{ color: TYPE_META[t].color }}>{t}</span> {typeCounts[t]}명 ·
                      평균 {averages[t]}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="chart-desktop">
                <TeamScatterPlot
                  participants={filtered}
                  nameMode={group?.nameDisplayMode || 'open'}
                  showScores={showScores}
                  selectedId={selected?.id}
                  onSelect={setSelected}
                  zoom={zoom}
                />
              </div>
            </section>

            <aside className="member-panel">
              <h2>구성원 상세</h2>
              {!selected ? (
                <p className="muted">그래프의 점을 선택하면 상세가 표시됩니다.</p>
              ) : (
                <>
                  <h3>{selected.displayName}</h3>
                  <p className="muted">{selected.teamName || '팀명 미등록'}</p>
                  <p>
                    {selected.isMixed
                      ? `${selected.primaryType}·${selected.secondaryType} 혼합형`
                      : `${selected.primaryType} 주 / ${selected.secondaryType} 보조`}
                  </p>
                  <DiscBarChart scores={selected.scores} />
                  <p className="tip">
                    <strong>소통 팁</strong>
                    <br />
                    {TYPE_META[selected.primaryType].communication}
                  </p>
                  <section className="admin-guide">
                    <h4>{TYPE_META[selected.primaryType].fullName}과 대화할 때</h4>
                    {ADMIN_GUIDE_SECTIONS.map(({ key, title }) => (
                      <div key={key} className="admin-guide__block">
                        <strong>{title}</strong>
                        <ul>
                          {CONVERSATION_GUIDE[selected.primaryType][key].map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>
                  <p className="muted">
                    완료 {new Date(selected.completedAt).toLocaleString('ko-KR')}
                  </p>
                  <div className="rename-row">
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      placeholder="이름 수정"
                    />
                    <button type="button" className="btn btn--ghost" onClick={() => void onRename()}>
                      수정
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => void onDeleteSelected()}
                  >
                    응답 초기화
                  </button>
                </>
              )}
            </aside>
          </div>

          <Disclaimer />
        </>
      )}
    </main>
  );
}

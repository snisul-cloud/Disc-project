import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Disclaimer } from '../components/Disclaimer';
import { TEAM_OPTIONS } from '../data/teams';
import { ensureGroup, isNameTaken, usingDemoStore } from '../lib/store';
import { saveSession } from '../lib/session';

export function HomePage() {
  const navigate = useNavigate();
  const [groupCode, setGroupCode] = useState(
    import.meta.env.VITE_DEFAULT_GROUP_CODE || 'WORKSHOP2026',
  );
  const [displayName, setDisplayName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [consented, setConsented] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dupConfirm, setDupConfirm] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!groupCode.trim() || !displayName.trim()) {
      setError('그룹 코드와 이름을 모두 입력해 주세요.');
      return;
    }
    if (!teamName) {
      setError('팀명을 선택해 주세요.');
      return;
    }
    if (!consented) {
      setError('이름·결과 표시 안내에 동의해 주세요.');
      return;
    }

    setLoading(true);
    try {
      const group = await ensureGroup(groupCode);
      const taken = await isNameTaken(group.id, displayName.trim());
      if (taken && !dupConfirm) {
        setDupConfirm(true);
        setError(
          '같은 그룹에 이미 같은 이름이 있습니다. 표시명을 바꾸거나, 본인 결과라면 아래 「내 결과 보기」로 이동해 주세요.',
        );
        setLoading(false);
        return;
      }
      if (taken) {
        setError('중복 이름으로는 새로 시작할 수 없습니다. 「내 결과 보기」에서 조회해 주세요.');
        setLoading(false);
        return;
      }

      saveSession({
        groupCode: group.code,
        groupId: group.id,
        displayName: displayName.trim(),
        teamName,
        consented: true,
      });
      navigate('/survey');
    } catch (err) {
      setError(err instanceof Error ? err.message : '시작에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page page--narrow">
      <header className="hero">
        <p className="eyebrow">DISC 업무 행동유형</p>
        <h1>단체 팀 진단</h1>
        <p className="lede">
          30~40명 구성원이 함께 응답하고, 개인 결과와 팀 분포를 확인하는 워크숍용 참고 도구입니다.
        </p>
      </header>

      {usingDemoStore() && (
        <div className="banner">
          Supabase 미연결 — 브라우저 데모 모드로 동작합니다. 여러 기기 취합을 위해 `.env`에
          Supabase를 설정하세요.
        </div>
      )}

      <form className="card-form" onSubmit={handleSubmit}>
        <label>
          그룹 코드
          <input
            value={groupCode}
            onChange={(e) => {
              setGroupCode(e.target.value.toUpperCase());
              setDupConfirm(false);
            }}
            placeholder="예: WORKSHOP2026"
            autoComplete="off"
            required
          />
        </label>

        <label>
          팀명
          <select
            value={teamName}
            onChange={(e) => {
              setTeamName(e.target.value);
              setDupConfirm(false);
            }}
            required
          >
            <option value="" disabled>
              팀을 선택해 주세요
            </option>
            {TEAM_OPTIONS.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </label>

        <label>
          이름 또는 표시명
          <input
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setDupConfirm(false);
            }}
            placeholder="운영자와 합의한 표시명"
            autoComplete="nickname"
            required
          />
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={consented}
            onChange={(e) => setConsented(e.target.checked)}
          />
          <span>운영자 화면에 내 이름과 결과가 표시되는 것에 동의합니다.</span>
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? '확인 중…' : '진단 시작'}
        </button>
      </form>

      <Disclaimer />

      <p className="admin-link">
        이미 진단하셨나요? <Link to="/my-result">내 결과 보기</Link>
      </p>
      <p className="admin-link">
        운영자이신가요? <Link to="/admin">관리자 화면</Link>
      </p>
    </main>
  );
}

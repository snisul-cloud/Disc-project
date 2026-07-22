import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Disclaimer } from '../components/Disclaimer';
import { saveSession } from '../lib/session';
import { getGroupByCode, getParticipantByName } from '../lib/store';

export function MyResultLookupPage() {
  const navigate = useNavigate();
  const [groupCode, setGroupCode] = useState(
    import.meta.env.VITE_DEFAULT_GROUP_CODE || 'WORKSHOP2026',
  );
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!groupCode.trim() || !displayName.trim()) {
      setError('그룹 코드와 이름을 모두 입력해 주세요.');
      return;
    }

    setLoading(true);
    try {
      const group = await getGroupByCode(groupCode);
      if (!group) {
        setError('해당 그룹 코드를 찾을 수 없습니다.');
        return;
      }

      const participant = await getParticipantByName(group.id, displayName.trim());
      if (!participant) {
        setError('이 그룹에서 해당 이름의 응답을 찾을 수 없습니다. 표시명을 확인해 주세요.');
        return;
      }

      saveSession({
        groupCode: group.code,
        groupId: group.id,
        displayName: participant.displayName,
        teamName: participant.teamName || undefined,
        participantId: participant.id,
        consented: true,
      });
      sessionStorage.setItem('disc-last-result', JSON.stringify(participant));
      navigate('/result', { state: { participant } });
    } catch (err) {
      setError(err instanceof Error ? err.message : '결과 조회에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page page--narrow">
      <header className="hero">
        <p className="eyebrow">이미 참여한 구성원</p>
        <h1>내 결과 보기</h1>
        <p className="lede">
          진단할 때 사용한 그룹 코드와 표시명을 입력하면 개인 결과를 다시 확인할 수 있습니다.
        </p>
      </header>

      <form className="card-form" onSubmit={handleSubmit}>
        <label>
          그룹 코드
          <input
            value={groupCode}
            onChange={(e) => setGroupCode(e.target.value.toUpperCase())}
            placeholder="예: WORKSHOP2026"
            autoComplete="off"
            required
          />
        </label>

        <label>
          이름 또는 표시명
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="진단 시 입력한 표시명"
            autoComplete="nickname"
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? '조회 중…' : '결과 보기'}
        </button>
      </form>

      <Disclaimer />

      <p className="admin-link">
        아직 진단하지 않으셨나요? <Link to="/">진단 시작</Link>
      </p>
    </main>
  );
}

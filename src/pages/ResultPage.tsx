import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { DiscBarChart } from '../components/DiscBarChart';
import { Disclaimer } from '../components/Disclaimer';
import { CONVERSATION_GUIDE, PERSONAL_GUIDE_SECTIONS, TYPE_META } from '../data/resultCopy';
import { displayLabel } from '../lib/scoring';
import { loadSession } from '../lib/session';
import type { Participant } from '../types';

export function ResultPage() {
  const location = useLocation();
  const session = loadSession();
  const fromNav = (location.state as { participant?: Participant } | null)?.participant;
  const [participant, setParticipant] = useState<Participant | null>(() => {
    if (fromNav) return fromNav;
    const cached = sessionStorage.getItem('disc-last-result');
    return cached ? (JSON.parse(cached) as Participant) : null;
  });

  useEffect(() => {
    if (fromNav) {
      sessionStorage.setItem('disc-last-result', JSON.stringify(fromNav));
      setParticipant(fromNav);
    }
  }, [fromNav]);

  if (!session) return <Navigate to="/" replace />;

  if (!participant) {
    return (
      <main className="page page--narrow">
        <p>결과를 찾을 수 없습니다. 진단을 다시 진행해 주세요.</p>
        <Link to="/">처음으로</Link>
      </main>
    );
  }

  const primary = TYPE_META[participant.primaryType];
  const guide = CONVERSATION_GUIDE[participant.primaryType];
  const label = displayLabel(
    participant.primaryType,
    participant.secondaryType,
    participant.isMixed,
  );

  return (
    <main className="page page--narrow result">
      <p className="eyebrow">
        {participant.teamName ? `${participant.teamName} · ` : ''}
        {session.displayName}님의 결과
      </p>
      <h1>{label}</h1>
      <p className="lede">{primary.description}</p>

      <DiscBarChart scores={participant.scores} />

      <section className="result-grid">
        <article>
          <h2>강점</h2>
          <p>{primary.strengths}</p>
        </article>
        <article>
          <h2>주의점</h2>
          <p>{primary.cautions}</p>
        </article>
        <article>
          <h2>스트레스 반응</h2>
          <p>{primary.stress}</p>
        </article>
        <article>
          <h2>소통 팁</h2>
          <p>{primary.communication}</p>
        </article>
      </section>

      {participant.isMixed && (
        <p className="mixed-note">
          보조 유형 {TYPE_META[participant.secondaryType].fullName} 성향도 함께 나타나는
          혼합형입니다. 상황에 따라 두 경향이 번갈아 드러날 수 있습니다.
        </p>
      )}

      <section className="conversation-guide">
        <h2>{primary.fullName}과 대화할 때</h2>
        {PERSONAL_GUIDE_SECTIONS.map(({ key, title }) => (
          <article key={key} className="conversation-guide__block">
            <h3>{title}</h3>
            <ul>
              {guide[key].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <Disclaimer />
      <p className="admin-link">
        <Link to="/my-result">다른 기기에서 다시 보기</Link>
        {' · '}
        <Link to="/">다른 이름으로 다시 시작</Link>
      </p>
    </main>
  );
}

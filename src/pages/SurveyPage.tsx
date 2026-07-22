import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { QUESTIONS, SCALE_LABELS } from '../data/questions';
import { Disclaimer } from '../components/Disclaimer';
import { loadSession, saveSession } from '../lib/session';
import { submitParticipant } from '../lib/store';

export function SurveyPage() {
  const navigate = useNavigate();
  const session = loadSession();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => Array(QUESTIONS.length).fill(null),
  );
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(Boolean(session?.participantId));

  const progress = useMemo(
    () => Math.round((answers.filter((a) => a !== null).length / QUESTIONS.length) * 100),
    [answers],
  );

  if (!session?.groupId || !session.displayName || !session.teamName) {
    return <Navigate to="/" replace />;
  }

  if (submitted && session.participantId) {
    return <Navigate to="/result" replace />;
  }

  const question = QUESTIONS[step];
  const current = answers[step];
  const allAnswered = answers.every((a) => a !== null);

  function setAnswer(value: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = value;
      return next;
    });
  }

  function goNext() {
    if (current === null) return;
    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setConfirming(true);
    }
  }

  async function handleSubmit() {
    if (!allAnswered || submitted || !session?.groupId) return;
    setSubmitting(true);
    setError('');
    try {
      const participant = await submitParticipant({
        groupId: session.groupId,
        displayName: session.displayName,
        teamName: session.teamName,
        answers: answers as number[],
      });
      saveSession({ ...session, participantId: participant.id });
      sessionStorage.setItem('disc-last-result', JSON.stringify(participant));
      setSubmitted(true);
      navigate('/result', { state: { participant } });
    } catch (err) {
      setError(err instanceof Error ? err.message : '제출에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirming) {
    return (
      <main className="page page--narrow">
        <h1>제출 전 확인</h1>
        <dl className="confirm-list">
          <div>
            <dt>이름</dt>
            <dd>{session.displayName}</dd>
          </div>
          <div>
            <dt>팀명</dt>
            <dd>{session.teamName}</dd>
          </div>
          <div>
            <dt>그룹 코드</dt>
            <dd>{session.groupCode}</dd>
          </div>
          <div>
            <dt>응답</dt>
            <dd>{QUESTIONS.length}문항 모두 응답 완료</dd>
          </div>
        </dl>
        <Disclaimer compact />
        {error && <p className="error">{error}</p>}
        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>
            돌아가서 수정
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={submitting || submitted}
            onClick={handleSubmit}
          >
            {submitting ? '제출 중…' : '최종 제출'}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page page--narrow survey">
      <div className="survey__top">
        <div className="survey__meta">
          <span>
            {step + 1} / {QUESTIONS.length}
          </span>
          <span>
            {session.teamName} · {session.displayName}
          </span>
        </div>
        <div className="progress" aria-hidden>
          <div className="progress__fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <h1 className="survey__q">{question.text}</h1>

      <div className="scale" role="radiogroup" aria-label="응답 선택">
        {SCALE_LABELS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={current === opt.value}
            className={`scale__opt ${current === opt.value ? 'is-selected' : ''}`}
            onClick={() => setAnswer(opt.value)}
          >
            <span className="scale__num">{opt.value}</span>
            <span className="scale__label">{opt.label}</span>
          </button>
        ))}
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn--ghost"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          이전
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={current === null}
          onClick={goNext}
        >
          {step === QUESTIONS.length - 1 ? '확인하기' : '다음'}
        </button>
      </div>
    </main>
  );
}

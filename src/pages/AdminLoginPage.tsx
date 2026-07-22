import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Disclaimer } from '../components/Disclaimer';
import { saveAdminAuth } from '../lib/session';
import { usingDemoStore, verifyAdmin } from '../lib/store';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [groupCode, setGroupCode] = useState(
    import.meta.env.VITE_DEFAULT_GROUP_CODE || 'WORKSHOP2026',
  );
  const [adminCode, setAdminCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const group = await verifyAdmin(groupCode, adminCode);
      if (!group) {
        setError('그룹 코드 또는 관리자 코드가 올바르지 않습니다.');
        return;
      }
      saveAdminAuth(group.id, group.code);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page page--narrow">
      <header className="hero">
        <p className="eyebrow">관리자</p>
        <h1>팀 분포 보기</h1>
        <p className="lede">
          관리자 코드로 구성원 이름과 팀 분포도를 확인합니다. PC·태블릿 사용을 권장합니다.
        </p>
      </header>

      {usingDemoStore() && (
        <div className="banner">
          데모 모드 — 기본 관리자 코드는 <code>admin2026</code> 입니다.
        </div>
      )}

      <form className="card-form" onSubmit={handleSubmit}>
        <label>
          그룹 코드
          <input
            value={groupCode}
            onChange={(e) => setGroupCode(e.target.value.toUpperCase())}
            required
          />
        </label>
        <label>
          관리자 코드
          <input
            type="password"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? '확인 중…' : '관리자 입장'}
        </button>
      </form>

      <Disclaimer compact />
      <p className="admin-link">
        <Link to="/">참여자 화면으로</Link>
      </p>
    </main>
  );
}

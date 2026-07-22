# DISC 업무 행동유형 · 단체 진단 MVP

30~40명 구성원이 그룹 코드로 참여해 24문항에 응답하고, 관리자가 팀 분포도를 확인하는 웹앱입니다.

> 성격 검사가 아니라 **업무·협업 행동 경향 참고용** 도구입니다. 채용·승진·성과평가의 단독 근거로 사용하지 마세요.

## 실행

```bash
cd disc-team
npm install
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.

### 데모 모드 (기본)

`.env`에 Supabase를 넣지 않으면 **브라우저 localStorage 데모 모드**로 동작합니다.

- 그룹 코드: `WORKSHOP2026`
- 관리자 코드: `admin2026`
- 샘플 참여자 8명이 미리 들어 있습니다.

> 데모 모드는 기기 간 실시간 취합이 되지 않습니다. 워크숍 실사용은 Supabase 연결이 필요합니다.

## 환경 변수 (`.env`)

프로젝트 루트의 `.env` 파일을 열고 아래 값을 입력하세요. (`.gitignore`에 포함되어 커밋되지 않습니다.)

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_OPENAI_API_KEY=sk-...
VITE_DEFAULT_GROUP_CODE=WORKSHOP2026
VITE_DEFAULT_ADMIN_CODE=admin2026
VITE_TARGET_COUNT=40
```

| 변수 | 설명 |
|------|------|
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon public key |
| `VITE_OPENAI_API_KEY` | OpenAI API key |

값을 바꾼 뒤에는 **반드시 `npm run dev`를 재시작**하세요.

### Supabase 연결

1. Supabase 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 실행
3. `.env`에 URL·anon key 입력 후 개발 서버 재시작

> `VITE_` 접두사 변수는 브라우저 번들에 포함됩니다. OpenAI 키는 실서비스에서 서버/Edge Function 프록시를 권장합니다.

## 핵심 기능 (2개)

1. **그룹 참여 및 24문항 응답** — 그룹 코드·이름·동의 → 1문항씩 Likert 1~5 → 제출
2. **개인 결과 및 관리자 팀 분포도** — 개인 DISC 결과 / 관리자 산점도·필터·CSV

## 채점

- 일반: 선택 점수 그대로 / 역채점: `6 - 선택`
- 유형별 원점수 6~30 → `((원점수 - 6) / 24) × 100` 반올림
- 1·2위 차이 ≤ 5점이면 혼합형

## 경로

| 경로 | 용도 |
|------|------|
| `/` | 참여자 입장 |
| `/survey` | 24문항 |
| `/result` | 개인 결과 |
| `/admin` | 관리자 로그인 |
| `/admin/dashboard` | 팀 분포도 |

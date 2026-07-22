import type { Question } from '../types';

/** 개발자용 문항 — 참여자 화면에는 text만 표시 */
export const QUESTIONS: Question[] = [
  { id: 1, type: 'D', text: '의견이 엇갈릴 때 결정을 미루기보다 방향을 정하는 편이다.', scoring: 'normal' },
  { id: 2, type: 'I', text: '처음 만난 사람에게 먼저 말을 거는 것이 어렵지 않다.', scoring: 'normal' },
  { id: 3, type: 'S', text: '개인의 성과만큼 팀원들이 편안하게 협력하는 것도 중요하다고 생각한다.', scoring: 'normal' },
  { id: 4, type: 'C', text: '일을 시작하기 전에 기준과 절차를 먼저 확인한다.', scoring: 'normal' },
  { id: 5, type: 'D', text: '새로운 일이 주어지면 자세한 설명을 기다리기보다 먼저 행동한다.', scoring: 'normal' },
  { id: 6, type: 'I', text: '생각을 혼자 정리하기보다 사람들과 이야기하며 발전시키는 편이다.', scoring: 'normal' },
  { id: 7, type: 'S', text: '갈등이 발생하면 바로 맞서기보다 서로의 입장을 조율하려 한다.', scoring: 'normal' },
  { id: 8, type: 'C', text: '다른 사람들이 지나친 오류나 누락을 발견하는 편이다.', scoring: 'normal' },
  { id: 9, type: 'D', text: '경쟁하거나 목표를 달성해야 하는 상황에서 의욕이 높아진다.', scoring: 'normal' },
  { id: 10, type: 'I', text: '팀의 분위기가 가라앉으면 자연스럽게 분위기를 바꾸려 한다.', scoring: 'normal' },
  { id: 11, type: 'S', text: '반복되는 업무라도 맡은 일을 꾸준히 수행하는 편이다.', scoring: 'normal' },
  { id: 12, type: 'C', text: '중요한 결정을 내릴 때 감정보다 근거와 데이터를 중요하게 생각한다.', scoring: 'normal' },
  { id: 13, type: 'D', text: '팀에서 중요한 결정이나 책임을 맡는 것이 크게 부담스럽지 않다.', scoring: 'normal' },
  { id: 14, type: 'I', text: '내 아이디어를 설명하고 다른 사람의 공감을 얻는 과정이 즐겁다.', scoring: 'normal' },
  { id: 15, type: 'S', text: '급격하게 변하는 환경보다 예측할 수 있는 환경에서 편안함을 느낀다.', scoring: 'normal' },
  { id: 16, type: 'C', text: '결과물을 제출하기 전에 세부 내용을 다시 점검한다.', scoring: 'normal' },
  { id: 17, type: 'D', text: '의견이 엇갈리면 다른 사람이 결정할 때까지 기다리는 편이다.', scoring: 'reverse' },
  { id: 18, type: 'I', text: '새로운 사람들과 대화할 때 먼저 말을 꺼내기 어렵다.', scoring: 'reverse' },
  { id: 19, type: 'S', text: '계획이 갑자기 바뀌어도 별다른 부담을 느끼지 않는다.', scoring: 'reverse' },
  { id: 20, type: 'C', text: '세부 오류가 있더라도 전체 일정이 맞으면 괜찮다고 생각한다.', scoring: 'reverse' },
  { id: 21, type: 'D', text: '책임이 큰 일은 가능하면 다른 사람에게 맡기고 싶다.', scoring: 'reverse' },
  { id: 22, type: 'I', text: '내 생각을 여러 사람 앞에서 설명하는 일을 피하는 편이다.', scoring: 'reverse' },
  { id: 23, type: 'S', text: '관계의 안정성보다 빠른 변화와 새로운 방식을 더 선호한다.', scoring: 'reverse' },
  { id: 24, type: 'C', text: '충분한 근거가 없어도 직감에 따라 결정하는 편이다.', scoring: 'reverse' },
];

export const SCALE_LABELS = [
  { value: 1, label: '전혀 그렇지 않다' },
  { value: 2, label: '그렇지 않다' },
  { value: 3, label: '보통이다' },
  { value: 4, label: '그렇다' },
  { value: 5, label: '매우 그렇다' },
] as const;

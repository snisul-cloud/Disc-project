/**
 * OpenAI 클라이언트 설정 헬퍼
 * 키가 없으면 null을 반환합니다. (기능 호출 전에 확인하세요)
 */
import { env, isOpenAIConfigured } from './env';

export { isOpenAIConfigured };

export function getOpenAIApiKey(): string | null {
  return isOpenAIConfigured ? env.openaiApiKey : null;
}

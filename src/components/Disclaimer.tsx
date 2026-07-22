import { DISCLAIMER } from '../data/resultCopy';

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <p className={`disclaimer ${compact ? 'disclaimer--compact' : ''}`}>{DISCLAIMER}</p>
  );
}

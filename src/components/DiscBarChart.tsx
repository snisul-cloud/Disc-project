import { TYPE_META, TYPE_ORDER } from '../data/resultCopy';
import type { DiscScores } from '../types';

export function DiscBarChart({ scores }: { scores: DiscScores }) {
  return (
    <div className="bar-chart" role="img" aria-label="DISC 점수 막대그래프">
      {TYPE_ORDER.map((type) => (
        <div key={type} className="bar-chart__row">
          <div className="bar-chart__label">
            <span className="bar-chart__type" style={{ color: TYPE_META[type].color }}>
              {type}
            </span>
            <span>{TYPE_META[type].name}</span>
          </div>
          <div className="bar-chart__track">
            <div
              className="bar-chart__fill"
              style={{
                width: `${scores[type]}%`,
                background: TYPE_META[type].color,
              }}
            />
          </div>
          <div className="bar-chart__score">{scores[type]}</div>
        </div>
      ))}
    </div>
  );
}

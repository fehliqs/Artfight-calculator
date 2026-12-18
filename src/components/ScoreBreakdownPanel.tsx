import { ScoreCalculation } from '../utils/scoring';

interface ScoreBreakdownPanelProps {
  calculation: ScoreCalculation;
  copied: boolean;
  onCopy: () => void;
  onReset: () => void;
  variant?: 'bottom' | 'sidebar';
}

export function ScoreBreakdownPanel({
  calculation,
  copied,
  onCopy,
  onReset,
  variant = 'bottom',
}: ScoreBreakdownPanelProps) {
  return (
    <div className={`score-panel score-panel--${variant}`}>
      <div className="score-panel-heading-row">
        <h2 className="section-title">Score</h2>
        {variant === 'sidebar' && (
          <button
            type="button"
            className="sidebar-copy-btn"
            onClick={onCopy}
            aria-label="Copy formula and score"
            title="Copy formula and score"
          >
            <img
              src="./assets/content-copy.svg"
              alt=""
              width={20}
              height={20}
              className="copy-icon-invert"
            />
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        )}
      </div>

      <div className="score-breakdown-list">
        <p className="score-style-label">{calculation.styleLabel}</p>

        <div className="score-row">
          <span className="score-row-label">{calculation.linework.label}</span>
          <span className="score-row-value">+ {calculation.linework.points}</span>
        </div>

        <div className="score-row">
          <span className="score-row-label">{calculation.shading.label}</span>
          <span className="score-row-value">+ {calculation.shading.points}</span>
        </div>

        <div className="score-row">
          <span className="score-row-label">{calculation.coloring.label}</span>
          <span className="score-row-value">+ {calculation.coloring.points}</span>
        </div>

        <div className="score-row">
          <span className="score-row-label">Character count</span>
          <span className="score-row-value">× {calculation.totalCharacters}</span>
        </div>

        {calculation.activeCharacters.map((char) => (
          <div className="score-row" key={char.id}>
            <span className="score-row-label">{char.label}</span>
            <span className="score-row-value">+ {char.points}</span>
          </div>
        ))}

        <div className="score-row">
          <span className="score-row-label">{calculation.background.label}</span>
          <span className="score-row-value">+ {calculation.background.points}</span>
        </div>

        {calculation.fitsTheTheme && (
          <div className="score-row">
            <span className="score-row-label">Fits the theme</span>
            <span className="score-row-value">+ 5</span>
          </div>
        )}

        {calculation.tellsAStory && (
          <div className="score-row">
            <span className="score-row-label">Tells a story</span>
            <span className="score-row-value">+ 5</span>
          </div>
        )}

        {calculation.friendlyFire && (
          <div className="score-row">
            <span className="score-row-label">Friendly fire</span>
            <span className="score-row-value">× ¾</span>
          </div>
        )}
      </div>

      <div className="score-total-block">
        <div className="formula-underline-group formula-underline-group--dark">
          <p className="formula-text formula-text--dark">{calculation.formula}</p>
          <img
            src="./assets/formula-line-dark.svg"
            alt=""
            className="formula-line-img"
            aria-hidden="true"
          />
        </div>

        <div className="score-total-actions">
          {variant === 'bottom' && (
            <button
              type="button"
              className="bottom-copy-btn"
              onClick={onCopy}
              aria-label="Copy formula and score"
              title="Copy formula and score"
            >
              <img
                src="./assets/content-copy.svg"
                alt=""
                width={20}
                height={20}
                className="copy-icon-invert"
              />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          )}
          <div className="score-pill score-pill--large" aria-live="polite">
            {calculation.totalScore}
          </div>
        </div>
      </div>

      <div className="calculator-actions">
        <button type="button" className="reset-link-btn" onClick={onReset}>
          Reset calculator
        </button>
      </div>
    </div>
  );
}

import { ScoreCalculation } from '../utils/scoring';

interface FloatingScoreOverlayProps {
  calculation: ScoreCalculation;
  visible: boolean;
  copied: boolean;
  onCopy: () => void;
}

export function FloatingScoreOverlay({
  calculation,
  visible,
  copied,
  onCopy,
}: FloatingScoreOverlayProps) {
  return (
    <div
      className={`floating-overlay${visible ? ' floating-overlay--visible' : ''}`}
      aria-hidden={!visible}
    >
      <div className="floating-overlay-inner">
        <div className="floating-card">
          <p className="floating-card-title">Score</p>
          <div className="floating-card-body">
            <div className="formula-underline-group formula-underline-group--light">
              <p className="formula-text formula-text--light">{calculation.formula}</p>
              <img
                src="./assets/formula-line-light.svg"
                alt=""
                className="formula-line-img"
                aria-hidden="true"
              />
            </div>

            <div className="floating-card-bottom-row">
              <div className="score-pill score-pill--overlay" aria-live="polite">
                {calculation.totalScore}
              </div>

              <button
                type="button"
                className="floating-copy-btn"
                onClick={onCopy}
                tabIndex={visible ? 0 : -1}
                aria-label="Copy formula and score"
                title="Copy formula and score"
              >
                {copied && <span className="floating-copied-badge">Copied!</span>}
                <img
                  src="./assets/content-copy.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="floating-copy-icon"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

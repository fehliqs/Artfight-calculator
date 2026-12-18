import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHARACTER_TYPES,
  CalculatorState,
  CharacterTypeId,
  ComplexityGroupId,
  EXTRA_TOGGLES,
  ExtraToggleId,
  SECTION_HELP,
  STYLES,
  StyleId,
  createInitialCalculatorState,
  getComplexityGroupsForStyle,
} from './data/calculatorConfig';
import { calculateScore } from './utils/scoring';
import { SectionHeader } from './components/SectionHeader';
import { ScoreBreakdownPanel } from './components/ScoreBreakdownPanel';
import { FloatingScoreOverlay } from './components/FloatingScoreOverlay';

export default function App() {
  const [state, setState] = useState<CalculatorState>(createInitialCalculatorState);
  const [copied, setCopied] = useState(false);
  const [minCharHint, setMinCharHint] = useState(false);
  const [showFloatingOverlay, setShowFloatingOverlay] = useState(false);

  const styleSectionRef = useRef<HTMLElement>(null);
  const finalScoreRef = useRef<HTMLElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const minCharTimerRef = useRef<number | null>(null);

  const complexityGroups = useMemo(
    () => getComplexityGroupsForStyle(state.style),
    [state.style]
  );

  const calculation = useMemo(() => calculateScore(state), [state]);

  // Manage floating overlay visibility on scroll/resize:
  // Appears upon reaching the first choice (Style) and disappears when reaching the bottom Score section.
  useEffect(() => {
    const updateOverlayVisibility = () => {
      const styleEl = styleSectionRef.current;
      const finalEl = finalScoreRef.current;
      if (!styleEl || !finalEl) return;

      const viewportHeight = window.innerHeight;
      const styleRect = styleEl.getBoundingClientRect();
      const finalRect = finalEl.getBoundingClientRect();

      const reachedFirstChoice = styleRect.top <= viewportHeight * 0.72;
      const reachedFinalScore =
        finalRect.top <= viewportHeight - 100 ||
        window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 40;

      setShowFloatingOverlay(reachedFirstChoice && !reachedFinalScore);
    };

    updateOverlayVisibility();
    window.addEventListener('scroll', updateOverlayVisibility, { passive: true });
    window.addEventListener('resize', updateOverlayVisibility, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateOverlayVisibility);
      window.removeEventListener('resize', updateOverlayVisibility);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (minCharTimerRef.current !== null) window.clearTimeout(minCharTimerRef.current);
    };
  }, []);

  const handleStyleSelect = useCallback((styleId: StyleId) => {
    setState((prev) => ({ ...prev, style: styleId }));
  }, []);

  const handleComplexitySelect = useCallback(
    (groupId: ComplexityGroupId, optionId: string) => {
      setState((prev) => ({
        ...prev,
        complexity: {
          ...prev.complexity,
          [groupId]: optionId,
        },
      }));
    },
    []
  );

  const handleCharacterChange = useCallback(
    (charId: CharacterTypeId, delta: number) => {
      setState((prev) => {
        const currentCount = prev.characters[charId] ?? 0;
        const nextCount = currentCount + delta;
        if (nextCount < 0) return prev;

        const currentTotal = Object.values(prev.characters).reduce((sum, n) => sum + n, 0);
        if (delta < 0 && currentTotal <= 1) {
          setMinCharHint(true);
          if (minCharTimerRef.current !== null) {
            window.clearTimeout(minCharTimerRef.current);
          }
          minCharTimerRef.current = window.setTimeout(() => {
            setMinCharHint(false);
          }, 2200);
          return prev;
        }

        setMinCharHint(false);
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [charId]: nextCount,
          },
        };
      });
    },
    []
  );

  const handleExtraToggle = useCallback((extraId: ExtraToggleId) => {
    setState((prev) => ({
      ...prev,
      extras: {
        ...prev.extras,
        [extraId]: !prev.extras[extraId],
      },
    }));
  }, []);

  const handleCopy = useCallback(async () => {
    const text = calculation.copyText;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  }, [calculation.copyText]);

  const handleReset = useCallback(() => {
    setState(createInitialCalculatorState());
    setMinCharHint(false);
    styleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero-bg" aria-hidden="true">
          <img src="./assets/hero-shape.svg" alt="" className="hero-shape-img" />
        </div>
        <div className="hero-content">
          <h1 className="hero-title">
            Artfight
            <br />
            Calculator
          </h1>
          <p className="hero-banner-placeholder">Artfight Banner Ausschnitt</p>
          <p className="hero-description">
            Kleiner Beschreibungstext zu Zweck und Funktionsweise. Bla bla bla. Bla bla bla.
            Bla bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla
            bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla bla bla. Bla bla
            bla.
          </p>
        </div>
      </header>

      <main className="calculator-layout">
        <div className="calculator-flow">
          {/* STYLE SECTION */}
          <section
            ref={styleSectionRef}
            className="calc-section calc-section--plain"
            aria-labelledby="section-style-heading"
          >
            <div className="calc-section-inner">
              <SectionHeader
                id="section-style-heading"
                title="STyle"
                help={SECTION_HELP.style}
              />

              <div className="style-grid" role="radiogroup" aria-label="Artwork style">
                {STYLES.map((styleOption) => {
                  const selected = state.style === styleOption.id;
                  return (
                    <button
                      key={styleOption.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`style-card${selected ? ' style-card--selected' : ''}`}
                      onClick={() => handleStyleSelect(styleOption.id)}
                    >
                      <span className="style-card-box">
                        <span className="style-thumb" aria-hidden="true" />
                        <span className="style-label">{styleOption.label}</span>
                      </span>
                      <span className="style-radio" aria-hidden="true">
                        {selected && <span className="style-radio-dot" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="section-spacer" aria-hidden="true" />

          {/* TECHNICAL COMPLEXITY SECTION */}
          <section
            className="calc-section calc-section--band"
            aria-labelledby="section-complexity-heading"
          >
            <div className="calc-section-inner">
              <SectionHeader
                id="section-complexity-heading"
                title="Technical CompleXity"
                help={SECTION_HELP.complexity}
              />

              <div className="complexity-groups">
                {complexityGroups.map((group, groupIndex) => (
                  <Fragment key={group.id}>
                    <div
                      className="complexity-group"
                      role="radiogroup"
                      aria-labelledby={`complexity-group-${group.id}`}
                    >
                      <h3 id={`complexity-group-${group.id}`} className="group-heading">
                        {group.label}
                      </h3>

                      <div className="option-list">
                        {group.options.map((option) => {
                          const selected = state.complexity[group.id] === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={`radio-row${selected ? ' radio-row--selected' : ''}`}
                              onClick={() => handleComplexitySelect(group.id, option.id)}
                            >
                              <span className="radio-row-thumb" aria-hidden="true" />
                              <span className="radio-row-meta">
                                <span className="radio-row-label">{option.label}</span>
                                <span
                                  className={`point-tag${
                                    selected ? ' point-tag--on-highlight' : ''
                                  }`}
                                >
                                  + {option.points}
                                </span>
                              </span>
                              <span className="radio-indicator" aria-hidden="true">
                                {selected && <span className="radio-indicator-dot" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {groupIndex < complexityGroups.length - 1 && (
                      <div className="group-divider" aria-hidden="true">
                        <img
                          src="./assets/divider-line.svg"
                          alt=""
                          className="group-divider-img"
                        />
                      </div>
                    )}
                  </Fragment>
                ))}
              </div>
            </div>
          </section>

          <div className="section-spacer" aria-hidden="true" />

          {/* CHARACTERS SECTION */}
          <section
            className="calc-section calc-section--plain"
            aria-labelledby="section-characters-heading"
          >
            <div className="calc-section-inner">
              <SectionHeader
                id="section-characters-heading"
                title="Characters"
                help={SECTION_HELP.characters}
              />

              <div className="character-list">
                {CHARACTER_TYPES.map((charType) => {
                  const count = state.characters[charType.id] ?? 0;
                  const active = count > 0;
                  const canDecrease = calculation.totalCharacters > 1;

                  return (
                    <div
                      key={charType.id}
                      className={`character-row${active ? ' character-row--active' : ''}`}
                    >
                      <div className="character-row-meta">
                        <span className="character-row-label">{charType.label}</span>
                        <span
                          className={`point-tag${
                            active ? ' point-tag--on-highlight' : ''
                          }`}
                        >
                          + {charType.points}
                        </span>
                      </div>

                      <div className="stepper-controls">
                        {active && (
                          <button
                            type="button"
                            className={`stepper-btn stepper-btn--decrease${
                              !canDecrease ? ' stepper-btn--locked' : ''
                            }`}
                            aria-label={`Decrease ${charType.label}`}
                            aria-disabled={!canDecrease}
                            title={
                              canDecrease
                                ? `Decrease ${charType.label}`
                                : 'At least 1 character is required'
                            }
                            onClick={() => handleCharacterChange(charType.id, -1)}
                          >
                            −
                          </button>
                        )}
                        <span
                          className="stepper-count"
                          aria-label={`${charType.label} count`}
                        >
                          {count}
                        </span>
                        <button
                          type="button"
                          className="stepper-btn stepper-btn--increase"
                          aria-label={`Increase ${charType.label}`}
                          onClick={() => handleCharacterChange(charType.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="characters-summary-row">
                <div className="total-characters-block">
                  <p className="group-heading">Total characters</p>
                  <div className="score-pill score-pill--large" aria-live="polite">
                    {calculation.totalCharacters}
                  </div>
                  {minCharHint && (
                    <p className="min-char-hint" role="status">
                      At least 1 character is required.
                    </p>
                  )}
                </div>

                <div className="character-guide-wrap">
                  <img
                    src="./assets/character-guide.svg"
                    alt="Character framing guide showing portrait, body proportions, and chibi"
                    width={128.366}
                    height={225.575}
                    className="character-guide-img"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="section-spacer" aria-hidden="true" />

          {/* EXTRA SECTION */}
          <section
            className="calc-section calc-section--band"
            aria-labelledby="section-extra-heading"
          >
            <div className="calc-section-inner">
              <SectionHeader
                id="section-extra-heading"
                title="Extra"
                help={SECTION_HELP.extra}
              />

              <div className="extra-list">
                {EXTRA_TOGGLES.map((extra) => {
                  const active = state.extras[extra.id];
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      role="switch"
                      aria-checked={active}
                      className={`extra-row${active ? ' extra-row--active' : ''}`}
                      onClick={() => handleExtraToggle(extra.id)}
                    >
                      <span className="extra-row-meta">
                        <span className="extra-row-label">{extra.label}</span>
                        <span
                          className={`point-tag${
                            active ? ' point-tag--on-extra-active' : ''
                          }`}
                        >
                          {extra.badgeText}
                        </span>
                      </span>
                      <span className="extra-toggle-box" aria-hidden="true">
                        {active ? '✓' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="section-spacer mobile-only-spacer" aria-hidden="true" />

          {/* FINAL SCORE SECTION (Primary on Mobile/Tablet, hidden on Desktop where sticky sidebar lives) */}
          <section
            ref={finalScoreRef}
            className="calc-section calc-section--final-score"
            aria-label="Final Score"
          >
            <div className="calc-section-inner calc-section-inner--score">
              <ScoreBreakdownPanel
                calculation={calculation}
                copied={copied}
                onCopy={handleCopy}
                onReset={handleReset}
                variant="bottom"
              />
            </div>
          </section>
        </div>

        {/* DESKTOP STICKY SIDEBAR SCORE PANEL */}
        <aside className="desktop-score-sidebar" aria-label="Live Score Breakdown">
          <div className="desktop-score-card">
            <ScoreBreakdownPanel
              calculation={calculation}
              copied={copied}
              onCopy={handleCopy}
              onReset={handleReset}
              variant="sidebar"
            />
          </div>
        </aside>
      </main>

      {/* FLOATING SCORE OVERLAY (Mobile & Tablet) */}
      <FloatingScoreOverlay
        calculation={calculation}
        visible={showFloatingOverlay}
        copied={copied}
        onCopy={handleCopy}
      />
    </div>
  );
}

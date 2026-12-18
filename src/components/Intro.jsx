import { useEffect, useRef, useState } from 'react';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * "hello" -> "portfolio" typing intro. Same sequence and timings as before;
 * Esc or the skip button jumps straight to the end.
 */
export default function Intro({ onReveal }) {
  const [text, setText] = useState('');
  const [progress, setProgress] = useState(0);
  const [subtext, setSubtext] = useState('INITIALIZING SYSTEM...');
  const [stage, setStage] = useState('STAGE: 01 // INIT');
  const [isPortfolio, setIsPortfolio] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);

  const finishRef = useRef(() => {});
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  useEffect(() => {
    let finished = false;
    let cancelled = false;
    const timers = [];

    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      setText('portfolio');
      setIsPortfolio(true);
      setProgress(100);
      setSubtext('READY // MOUNTING PORTFOLIO');
      setStage('STAGE: 04 // MOUNTED');

      timers.push(
        setTimeout(() => {
          setExiting(true);
          document.body.classList.remove('landing-active');
          onRevealRef.current?.();
          // Remove the overlay from the page once the curtain has slid away.
          timers.push(setTimeout(() => setGone(true), 950));
        }, 450),
      );
    };
    finishRef.current = finish;
    const stopped = () => finished || cancelled;

    const typeWord = async (word, start, end, speed) => {
      for (let i = 1; i <= word.length; i++) {
        if (stopped()) return;
        setText(word.slice(0, i));
        setProgress(start + (i / word.length) * (end - start));
        await wait(Math.max(35, speed + Math.floor(Math.random() * 20) - 10));
      }
    };

    const deleteWord = async (word, speed) => {
      for (let i = word.length - 1; i >= 0; i--) {
        if (stopped()) return;
        setText(word.slice(0, i));
        await wait(speed);
      }
    };

    (async () => {
      setProgress(10);
      await wait(180);
      if (stopped()) return;

      setSubtext('GREETING USER...');
      setStage('STAGE: 01 // HELLO');
      await typeWord('hello', 10, 42, 105);
      await wait(650);
      if (stopped()) return;

      setSubtext('TRANSITIONING CONTEXT...');
      setStage('STAGE: 02 // SWITCH');
      await deleteWord('hello', 50);
      await wait(200);
      if (stopped()) return;

      setIsPortfolio(true);
      setSubtext('INITIALIZING PORTFOLIO...');
      setStage('STAGE: 03 // PORTFOLIO');
      await typeWord('portfolio', 42, 95, 90);
      await wait(550);
      finish();
    })();

    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (gone) return null;

  const pct = Math.min(100, Math.max(0, progress));

  return (
    <div className={`landing-intro${exiting ? ' landing-exit' : ''}`} aria-live="polite">
      <div className="landing-ambient-glow" />
      <div className="landing-grid-pattern" />

      <div className="landing-corner top-left">
        <span className="landing-tag-dot" />
        <span className="landing-corner-mono">SYS://AN.PORTFOLIO</span>
      </div>

      <div className="landing-corner top-right">
        <button
          className="landing-skip-btn"
          type="button"
          title="Skip intro (Esc)"
          onClick={() => finishRef.current()}
        >
          <span>SKIP INTRO</span>
          <kbd className="skip-kbd">ESC</kbd>
        </button>
      </div>

      <div className="landing-corner bottom-left">
        <span className="landing-corner-mono">SRM IST // CSE</span>
      </div>

      <div className="landing-corner bottom-right">
        <span className="landing-corner-mono">{stage}</span>
      </div>

      <div className="landing-center-content">
        <div className="landing-status-pill">
          <span className="landing-pulse-indicator" />
          <span>{subtext}</span>
        </div>

        <div className="landing-text-row">
          <span className="landing-prompt">&gt;</span>
          <span className={`landing-animated-text${isPortfolio ? ' is-portfolio' : ''}`}>{text}</span>
          <span className="landing-cursor">_</span>
        </div>

        <div className="landing-progress-container">
          <div className="landing-progress-bar" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <div className="landing-percent-row">
          <span className="landing-percent-label">INITIALIZE_SEQUENCE</span>
          <span className="landing-percent-val">{Math.round(pct)}%</span>
        </div>
      </div>
    </div>
  );
}

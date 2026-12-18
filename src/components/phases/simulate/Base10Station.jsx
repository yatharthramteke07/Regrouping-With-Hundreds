import { useState } from 'react';
import Base10Block from '../../shared/Base10Block';
import { onesRegroupCelebration, regroupCelebration } from '../../../utils/narration';
import { useAudio } from '../../../hooks/useAudio';

const PROBLEMS = [
  { type: 'add', opA: 158, opB: 274, ans: 432 },
  { type: 'add', opA: 247, opB: 165, ans: 412 },
  { type: 'sub', opA: 521, opB: 284, ans: 237 },
];

function getInitialBlocks(problem) {
  if (problem.type === 'add') {
    return {
      h: Math.floor(problem.opA / 100) + Math.floor(problem.opB / 100),
      t: Math.floor((problem.opA % 100) / 10) + Math.floor((problem.opB % 100) / 10),
      o: (problem.opA % 10) + (problem.opB % 10),
    };
  }
  return {
    h: Math.floor(problem.opA / 100),
    t: Math.floor((problem.opA % 100) / 10),
    o: problem.opA % 10,
  };
}

export default function Base10Station({ audioEnabled, onCompleteStation }) {
  const { narrate } = useAudio(audioEnabled);

  const [currentProblemIdx, setCurrentProblemIdx] = useState(0);
  const problem = PROBLEMS[currentProblemIdx];

  const [blocks, setBlocks] = useState(() => getInitialBlocks(PROBLEMS[0]));
  const [combined, setCombined] = useState(() => PROBLEMS[0].type === 'sub');
  // Track individual crossed-out block indices per column for subtraction
  const [crossedIndices, setCrossedIndices] = useState({ h: [], t: [], o: [] });
  const [feedback, setFeedback] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const loadProblem = (idx) => {
    const p = PROBLEMS[idx];
    setCurrentProblemIdx(idx);
    setBlocks(getInitialBlocks(p));
    setCombined(p.type === 'sub');
    setCrossedIndices({ h: [], t: [], o: [] });
    setFeedback('');
    setIsSuccess(false);
  };

  const handleResetCurrent = () => {
    loadProblem(currentProblemIdx);
  };

  const handleCombine = () => {
    setCombined(true);
    setFeedback('Now regroup any column that has 10 or more blocks!');
  };

  const handleRegroupOnes = () => {
    if (blocks.o >= 10) {
      setBlocks((prev) => ({
        ...prev,
        o: prev.o - 10,
        t: prev.t + 1,
      }));
      narrate(onesRegroupCelebration(), true, `base10-ones-regroup-p${currentProblemIdx}`);
      setFeedback('Regrouped 10 Ones into 1 Ten rod!');
    }
  };

  const handleRegroupTens = () => {
    if (blocks.t >= 10) {
      setBlocks((prev) => ({
        ...prev,
        t: prev.t - 10,
        h: prev.h + 1,
      }));
      narrate(regroupCelebration(), true, `base10-tens-regroup-p${currentProblemIdx}`);
      setFeedback('Regrouped 10 Tens into 1 Hundred flat!');
    }
  };

  const handleBorrowTen = () => {
    const availableTens = blocks.t - crossedIndices.t.length;
    if (availableTens >= 1) {
      setBlocks((prev) => ({
        ...prev,
        t: prev.t - 1,
        o: prev.o + 10,
      }));
      // Keep the same number of crossed-out tens, clamped to valid indices [0 .. newT - 1]
      setCrossedIndices((prev) => {
        const count = prev.t.length;
        const newT = blocks.t - 1;
        const valid = prev.t.filter((i) => i < newT);
        while (valid.length < count && valid.length < newT) {
          for (let i = 0; i < newT; i++) {
            if (!valid.includes(i)) {
              valid.push(i);
              break;
            }
          }
        }
        return { ...prev, t: valid };
      });
      setFeedback('Borrowed 1 Ten! Split it into 10 Ones cubes.');
    } else if (blocks.t >= 1) {
      setFeedback('You already crossed out all Tens! Uncross one or borrow a Hundred.');
    } else {
      setFeedback('No Tens left to borrow! Borrow a Hundred first.');
    }
  };

  const handleBorrowHundred = () => {
    const availableHundreds = blocks.h - crossedIndices.h.length;
    if (availableHundreds >= 1) {
      setBlocks((prev) => ({
        ...prev,
        h: prev.h - 1,
        t: prev.t + 10,
      }));
      setCrossedIndices((prev) => {
        const count = prev.h.length;
        const newH = blocks.h - 1;
        const valid = prev.h.filter((i) => i < newH);
        while (valid.length < count && valid.length < newH) {
          for (let i = 0; i < newH; i++) {
            if (!valid.includes(i)) {
              valid.push(i);
              break;
            }
          }
        }
        return { ...prev, h: valid };
      });
      setFeedback('Borrowed 1 Hundred! Split it into 10 Tens rods.');
    } else if (blocks.h >= 1) {
      setFeedback('You already crossed out all Hundreds! Uncross one first.');
    } else {
      setFeedback('No Hundreds left to borrow!');
    }
  };

  const handleToggleCrossOut = (col, index) => {
    if (problem.type !== 'sub' || isSuccess) return;
    setCrossedIndices((prev) => {
      const list = prev[col];
      const nextList = list.includes(index)
        ? list.filter((i) => i !== index)
        : [...list, index];
      return { ...prev, [col]: nextList };
    });
  };

  const handleSubmit = () => {
    if (problem.type === 'add') {
      if (blocks.o > 9 || blocks.t > 9) {
        setFeedback('Oops! You still have 10 or more blocks in a column. Regroup them first!');
        return;
      }
      const total = blocks.h * 100 + blocks.t * 10 + blocks.o;
      if (total === problem.ans) {
        setIsSuccess(true);
        setFeedback(`Correct! ${problem.opA} + ${problem.opB} = ${problem.ans}! Well done! 🎉`);
      } else {
        setFeedback('Calculated sum does not match correct answer. Try again.');
      }
    } else {
      const crossedH = crossedIndices.h.length;
      const crossedT = crossedIndices.t.length;
      const crossedO = crossedIndices.o.length;

      const subH = Math.floor(problem.opB / 100);
      const subT = Math.floor((problem.opB % 100) / 10);
      const subO = problem.opB % 10;

      const remainingH = blocks.h - crossedH;
      const remainingT = blocks.t - crossedT;
      const remainingO = blocks.o - crossedO;

      if (remainingH < 0 || remainingT < 0 || remainingO < 0) {
        setFeedback('You crossed out more blocks than you have in a column!');
        return;
      }

      if (remainingO > 9 || remainingT > 9) {
        setFeedback(`You still have 10 or more remaining blocks in a column! Make sure you cross out ${subH} Hundreds, ${subT} Tens, and ${subO} Ones.`);
        return;
      }

      const remainingTotal = remainingH * 100 + remainingT * 10 + remainingO;

      if (remainingTotal === problem.ans && crossedH === subH && crossedT === subT && crossedO === subO) {
        setIsSuccess(true);
        setFeedback(`Perfect! ${problem.opA} − ${problem.opB} = ${problem.ans}! You subtracted with borrowing! 🎉`);
      } else {
        setFeedback(
          `Not quite! To subtract ${problem.opB}, borrow if needed and cross out ${subH} Hundreds, ${subT} Tens, and ${subO} Ones (you crossed out ${crossedH}H, ${crossedT}T, ${crossedO}O).`
        );
      }
    }
  };

  const handleNextProblem = () => {
    if (currentProblemIdx < PROBLEMS.length - 1) {
      loadProblem(currentProblemIdx + 1);
    } else {
      onCompleteStation();
    }
  };

  const renderAddendsPreCombine = () => {
    const aH = Math.floor(problem.opA / 100);
    const aT = Math.floor((problem.opA % 100) / 10);
    const aO = problem.opA % 10;

    const bH = Math.floor(problem.opB / 100);
    const bT = Math.floor((problem.opB % 100) / 10);
    const bO = problem.opB % 10;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '8px 12px', borderRadius: '12px' }}>
          <h4 style={{ margin: '0 0 6px 0', color: '#60a5fa', fontSize: '14px', fontFamily: "'Fredoka One', Nunito, sans-serif" }}>
            First Number: {problem.opA} ({aH}H, {aT}T, {aO}O)
          </h4>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            {Array.from({ length: aH }).map((_, i) => <Base10Block key={`a-h-${i}`} type="hundreds" size={28} />)}
            {Array.from({ length: aT }).map((_, i) => <Base10Block key={`a-t-${i}`} type="tens" size={28} />)}
            {Array.from({ length: aO }).map((_, i) => <Base10Block key={`a-o-${i}`} type="ones" size={28} />)}
          </div>
        </div>

        <div style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '8px 12px', borderRadius: '12px' }}>
          <h4 style={{ margin: '0 0 6px 0', color: '#60a5fa', fontSize: '14px', fontFamily: "'Fredoka One', Nunito, sans-serif" }}>
            Second Number: {problem.opB} ({bH}H, {bT}T, {bO}O)
          </h4>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            {Array.from({ length: bH }).map((_, i) => <Base10Block key={`b-h-${i}`} type="hundreds" size={28} />)}
            {Array.from({ length: bT }).map((_, i) => <Base10Block key={`b-t-${i}`} type="tens" size={28} />)}
            {Array.from({ length: bO }).map((_, i) => <Base10Block key={`b-o-${i}`} type="ones" size={28} />)}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCombine}
          className="btn-gold"
          style={{
            padding: '10px 24px',
            fontSize: '15px',
            alignSelf: 'center',
          }}
        >
          Combine Blocks 📥
        </button>
      </div>
    );
  };

  const renderSandbox = () => {
    const remH = blocks.h - crossedIndices.h.length;
    const remT = blocks.t - crossedIndices.t.length;
    const remO = blocks.o - crossedIndices.o.length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr 1fr',
          gap: '8px',
          backgroundColor: 'rgba(13, 11, 38, 0.4)',
          border: '1.5px solid rgba(255,255,255,0.1)',
          borderRadius: '16px',
          padding: '8px',
          minHeight: 'clamp(135px, 23vh, 195px)',
          maxHeight: 'clamp(165px, 27vh, 225px)',
        }}>
          {/* Hundreds Column */}
          <div style={{ borderRight: '1.5px dashed rgba(255, 255, 255, 0.12)', paddingRight: '4px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h5 style={{ margin: '0 0 4px 0', color: '#60a5fa', textAlign: 'center', fontSize: '13px', fontFamily: "'Fredoka One', sans-serif" }}>
              Hundreds ({problem.type === 'sub' ? `${remH}` : blocks.h})
            </h5>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', overflowY: 'auto', flex: 1, padding: '2px' }}>
              {Array.from({ length: blocks.h }).map((_, i) => {
                const isCrossed = crossedIndices.h.includes(i);
                return (
                  <Base10Block
                    key={`sb-h-${i}`}
                    type="hundreds"
                    size={28}
                    crossedOut={isCrossed}
                    onClick={problem.type === 'sub' ? () => handleToggleCrossOut('h', i) : null}
                  />
                );
              })}
            </div>
          </div>

          {/* Tens Column */}
          <div style={{ borderRight: '1.5px dashed rgba(255, 255, 255, 0.12)', paddingRight: '4px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h5 style={{ margin: '0 0 4px 0', color: '#f97316', textAlign: 'center', fontSize: '13px', fontFamily: "'Fredoka One', sans-serif" }}>
              Tens ({problem.type === 'sub' ? `${remT}` : blocks.t})
            </h5>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', overflowY: 'auto', flex: 1, padding: '2px' }}>
              {Array.from({ length: blocks.t }).map((_, i) => {
                const isCrossed = crossedIndices.t.includes(i);
                return (
                  <Base10Block
                    key={`sb-t-${i}`}
                    type="tens"
                    size={28}
                    crossedOut={isCrossed}
                    onClick={problem.type === 'sub' ? () => handleToggleCrossOut('t', i) : null}
                  />
                );
              })}
            </div>
          </div>

          {/* Ones Column */}
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h5 style={{ margin: '0 0 4px 0', color: '#4ade80', textAlign: 'center', fontSize: '13px', fontFamily: "'Fredoka One', sans-serif" }}>
              Ones ({problem.type === 'sub' ? `${remO}` : blocks.o})
            </h5>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', overflowY: 'auto', flex: 1, padding: '2px' }}>
              {Array.from({ length: blocks.o }).map((_, i) => {
                const isCrossed = crossedIndices.o.includes(i);
                return (
                  <Base10Block
                    key={`sb-o-${i}`}
                    type="ones"
                    size={32}
                    crossedOut={isCrossed}
                    onClick={problem.type === 'sub' ? () => handleToggleCrossOut('o', i) : null}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
          {problem.type === 'add' ? (
            <>
              {blocks.o >= 10 && (
                <button
                  type="button"
                  onClick={handleRegroupOnes}
                  style={{
                    backgroundColor: '#10b981',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontFamily: "'Nunito', sans-serif",
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                  }}
                >
                  ⚡ Regroup 10 Ones
                </button>
              )}
              {blocks.t >= 10 && (
                <button
                  type="button"
                  onClick={handleRegroupTens}
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontFamily: "'Nunito', sans-serif",
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)',
                  }}
                >
                  ⚡ Regroup 10 Tens
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleBorrowTen}
                disabled={blocks.t - crossedIndices.t.length < 1 || isSuccess}
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: (blocks.t - crossedIndices.t.length < 1 || isSuccess) ? 'not-allowed' : 'pointer',
                  opacity: (blocks.t - crossedIndices.t.length < 1 || isSuccess) ? 0.5 : 1,
                  fontFamily: "'Nunito', sans-serif",
                  boxShadow: (blocks.t - crossedIndices.t.length < 1 || isSuccess) ? 'none' : '0 4px 12px rgba(245, 158, 11, 0.25)',
                }}
              >
                ✂️ Borrow Ten
              </button>
              <button
                type="button"
                onClick={handleBorrowHundred}
                disabled={blocks.h - crossedIndices.h.length < 1 || isSuccess}
                style={{
                  backgroundColor: '#3b82f6',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: (blocks.h - crossedIndices.h.length < 1 || isSuccess) ? 'not-allowed' : 'pointer',
                  opacity: (blocks.h - crossedIndices.h.length < 1 || isSuccess) ? 0.5 : 1,
                  fontFamily: "'Nunito', sans-serif",
                  boxShadow: (blocks.h - crossedIndices.h.length < 1 || isSuccess) ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.25)',
                }}
              >
                ✂️ Borrow Hundred
              </button>
              <button
                type="button"
                onClick={handleResetCurrent}
                disabled={isSuccess}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: '#cbd5e1',
                  border: '1px solid rgba(255,255,255,0.2)',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: isSuccess ? 'not-allowed' : 'pointer',
                  opacity: isSuccess ? 0.5 : 1,
                  fontFamily: "'Nunito', sans-serif",
                }}
              >
                ↺ Reset
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSuccess}
            className="btn-gold"
            style={{
              padding: '8px 16px',
              fontSize: '13px',
            }}
          >
            Submit Answer ✓
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', boxSizing: 'border-box', overflowY: 'auto' }}>
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}>
          <h3 className="text-learning-objective" style={{ margin: 0, fontSize: 'clamp(16px, 2.5vh, 22px)' }}>
            Station A: Base-10 Blocks
          </h3>
          <span className="text-body" style={{ fontSize: 'clamp(11px, 1.6vh, 14px)', color: 'var(--color-text-subtle)' }}>
            Problem {currentProblemIdx + 1} of {PROBLEMS.length}
          </span>
        </div>

        <p className="text-body" style={{ margin: '0 0 var(--space-xs) 0', fontSize: 'var(--fs-body-text)' }}>
          Solve: <span className="text-gold">{problem.type === 'add' ? `${problem.opA} + ${problem.opB}` : `${problem.opA} – ${problem.opB}`}</span>
        </p>

        {problem.type === 'sub' && (
          <p className="text-body" style={{ margin: '0 0 var(--space-xs) 0', fontSize: '13px', color: '#94a3b8', lineHeight: 1.4 }}>
            💡 Use <strong style={{ color: '#f59e0b' }}>Borrow Ten</strong> or <strong style={{ color: '#3b82f6' }}>Borrow Hundred</strong> if needed, then <strong>click blocks to cross them out</strong> to subtract {problem.opB}.
          </p>
        )}

        {!combined ? renderAddendsPreCombine() : renderSandbox()}
      </div>

      <div>
        {feedback && (
          <div style={{
            backgroundColor: isSuccess ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.06)',
            border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255, 255, 255, 0.12)'}`,
            color: isSuccess ? '#34d399' : '#e2e8f0',
            padding: '8px 12px',
            borderRadius: '10px',
            marginTop: '8px',
            fontWeight: 'bold',
            textAlign: 'center',
            fontSize: '13px',
          }}>
            {feedback}
          </div>
        )}

        {isSuccess && (
          <button
            type="button"
            onClick={handleNextProblem}
            className="btn-gold"
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              marginTop: '8px',
              marginLeft: 'auto',
              display: 'block',
            }}
          >
            {currentProblemIdx < PROBLEMS.length - 1 ? 'Next Problem ➔' : 'Complete Station A! 🎉'}
          </button>
        )}
      </div>
    </div>
  );
}

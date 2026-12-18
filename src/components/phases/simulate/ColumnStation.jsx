import { useState } from 'react';
import ColumnLayout from '../../shared/ColumnLayout';
import { useAudio } from '../../../hooks/useAudio';
import { playFeedback } from '../../../utils/narration';

const PROBLEMS = [
  { type: 'add', opA: 486, opB: 248, ans: 734 },
  { type: 'sub', opA: 631, opB: 275, ans: 356 },
  { type: 'add', opA: 359, opB: 268, ans: 627 },
];

function getInitialPrompt(p) {
  const oA = p.opA % 10;
  const oB = p.opB % 10;
  if (p.type === 'add') {
    return {
      step: 'ones_add',
      prompt: `Step 1: Add the Ones. What is ${oA} + ${oB}?`,
      highlightCol: 'o',
    };
  }
  return {
    step: 'ones_check',
    prompt: `Step 1: Look at the Ones. Can we subtract ${oB} from ${oA}?`,
    highlightCol: 'o',
  };
}

export default function ColumnStation({ audioEnabled, onCompleteStation }) {
  const { narrate } = useAudio(audioEnabled);

  const [currentIdx, setCurrentIdx] = useState(0);
  const problem = PROBLEMS[currentIdx];

  const init = getInitialPrompt(PROBLEMS[0]);
  const [step, setStep] = useState(init.step);
  const [userDigits, setUserDigits] = useState({ h: '', t: '', o: '' });
  const [carryDigits, setCarryDigits] = useState({ h: 0, t: 0 });
  const [borrowedFrom, setBorrowedFrom] = useState({ h: false, t: false });
  const [borrowedTo, setBorrowedTo] = useState({ t: false, o: false });

  const [prompt, setPrompt] = useState(init.prompt);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState('');
  const [highlightCol, setHighlightCol] = useState(init.highlightCol);

  const loadProblem = (idx) => {
    const p = PROBLEMS[idx];
    const nextInit = getInitialPrompt(p);
    setCurrentIdx(idx);
    setUserDigits({ h: '', t: '', o: '' });
    setCarryDigits({ h: 0, t: 0 });
    setBorrowedFrom({ h: false, t: false });
    setBorrowedTo({ t: false, o: false });
    setFeedback('');
    setInputVal('');
    setStep(nextInit.step);
    setPrompt(nextInit.prompt);
    setHighlightCol(nextInit.highlightCol);
  };

  const handleNextProblem = () => {
    if (currentIdx < PROBLEMS.length - 1) {
      loadProblem(currentIdx + 1);
    } else {
      onCompleteStation();
    }
  };

  const oA = problem.opA % 10;
  const oB = problem.opB % 10;
  const tA = Math.floor((problem.opA % 100) / 10);
  const tB = Math.floor((problem.opB % 100) / 10);
  const hA = Math.floor(problem.opA / 100);
  const hB = Math.floor(problem.opB / 100);

  const handleAction = (ans) => {
    setFeedback('');

    // ADDITION FLOW
    if (problem.type === 'add') {
      if (step === 'ones_add') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const sum = oA + oB;
        const parsed = parseInt(ans, 10);
        const isValid = sum >= 10 ? (parsed === sum || parsed === sum % 10) : parsed === sum;
        if (isValid) {
          setUserDigits((prev) => ({ ...prev, o: String(sum % 10) }));
          setInputVal('');
          if (sum >= 10) {
            setStep('ones_carry');
            setPrompt(`Correct! ${oA} + ${oB} = ${sum}. Write ${sum % 10} in Ones and carry 1 Ten to the Tens column.`);
          } else {
            setStep('tens_add');
            setHighlightCol('t');
            setPrompt(`Correct! ${oA} + ${oB} = ${sum}. Now add the Tens: ${tA} + ${tB}?`);
          }
        } else {
          setFeedback(`Not quite! Add ${oA} + ${oB} again.`);
        }
      } else if (step === 'ones_carry') {
        setCarryDigits((prev) => ({ ...prev, t: 1 }));
        setStep('tens_add');
        setPrompt(`Now add the Tens column with the carried 1: ${tA} + ${tB} + 1. What is the sum?`);
        setHighlightCol('t');
      } else if (step === 'tens_add') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const carryIn = carryDigits.t;
        const sum = tA + tB + carryIn;
        const parsed = parseInt(ans, 10);
        const isValid = sum >= 10 ? (parsed === sum || parsed === sum % 10) : parsed === sum;
        if (isValid) {
          setUserDigits((prev) => ({ ...prev, t: String(sum % 10) }));
          setInputVal('');
          if (sum >= 10) {
            setStep('tens_carry');
            setPrompt(`Nice! ${tA} + ${tB}${carryIn ? ` + ${carryIn}` : ''} = ${sum}. Write ${sum % 10} in Tens and carry 1 Hundred to the Hundreds column.`);
          } else {
            setStep('hundreds_add');
            setHighlightCol('h');
            setPrompt(`Nice! Now add the Hundreds: ${hA} + ${hB}?`);
          }
        } else {
          setFeedback(`Remember to add ${tA} + ${tB}${carryIn ? ` + ${carryIn} (carried)` : ''}! Try again.`);
        }
      } else if (step === 'tens_carry') {
        setCarryDigits((prev) => ({ ...prev, h: 1 }));
        setStep('hundreds_add');
        setPrompt(`Finally, add the Hundreds column with the carried 1: ${hA} + ${hB} + 1. What is the sum?`);
        setHighlightCol('h');
      } else if (step === 'hundreds_add') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const carryIn = carryDigits.h;
        const sum = hA + hB + carryIn;
        if (parseInt(ans, 10) === sum) {
          setUserDigits((prev) => ({ ...prev, h: String(sum) }));
          setInputVal('');
          setStep('done');
          setPrompt(`Perfect! ${problem.opA} + ${problem.opB} = ${problem.ans}.`);
          setHighlightCol(null);
          narrate(playFeedback(true), true, `column-station-done-p${currentIdx}`);
        } else {
          setFeedback(`Add ${hA} + ${hB}${carryIn ? ` + ${carryIn} (carried)` : ''}. Try again.`);
        }
      }
    }
    // SUBTRACTION FLOW
    else {
      if (step === 'ones_check') {
        const needsBorrow = oA < oB;
        const isNo = ans.toLowerCase().trim() === 'no';
        const isYes = ans.toLowerCase().trim() === 'yes';
        if (needsBorrow && isNo) {
          setStep('ones_borrow');
          setPrompt(`Correct! ${oA} is smaller than ${oB}. Tap "Borrow 1 Ten" to take 1 Ten from the Tens column.`);
        } else if (!needsBorrow && isYes) {
          setStep('ones_sub');
          setPrompt(`Correct! What is ${oA} − ${oB}?`);
        } else {
          setFeedback(needsBorrow
            ? `Wait, ${oA} is smaller than ${oB}! We cannot subtract without borrowing.`
            : `${oA} is big enough to subtract ${oB}!`);
        }
      } else if (step === 'ones_borrow') {
        setBorrowedFrom((prev) => ({ ...prev, t: true }));
        setBorrowedTo((prev) => ({ ...prev, o: true }));
        setStep('ones_sub');
        setPrompt(`The Tens digit becomes ${tA - 1}. The Ones column gains 10, making ${10 + oA}. Now what is ${10 + oA} – ${oB}?`);
      } else if (step === 'ones_sub') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const effectiveO = oA + (borrowedTo.o ? 10 : 0);
        const expected = effectiveO - oB;
        if (parseInt(ans, 10) === expected) {
          setUserDigits((prev) => ({ ...prev, o: String(expected) }));
          setStep('tens_check');
          const remT = tA - (borrowedFrom.t ? 1 : 0);
          setPrompt(`Awesome! Now look at the Tens column. We have ${remT} Tens left. Can we subtract ${tB} from ${remT}?`);
          setHighlightCol('t');
          setInputVal('');
        } else {
          setFeedback(`Subtract ${oB} from ${effectiveO}. Try again.`);
        }
      } else if (step === 'tens_check') {
        const remT = tA - (borrowedFrom.t ? 1 : 0);
        const needsBorrow = remT < tB;
        const isNo = ans.toLowerCase().trim() === 'no';
        const isYes = ans.toLowerCase().trim() === 'yes';
        if (needsBorrow && isNo) {
          setStep('tens_borrow');
          setPrompt(`Correct! ${remT} is smaller than ${tB}. Tap "Borrow 1 Hundred" from the Hundreds column.`);
        } else if (!needsBorrow && isYes) {
          setStep('tens_sub');
          setPrompt(`Correct! What is ${remT} − ${tB}?`);
        } else {
          setFeedback(needsBorrow
            ? `${remT} is smaller than ${tB}! We must borrow from the Hundreds column.`
            : `${remT} is big enough to subtract ${tB}!`);
        }
      } else if (step === 'tens_borrow') {
        const remT = tA - (borrowedFrom.t ? 1 : 0);
        setBorrowedFrom((prev) => ({ ...prev, h: true }));
        setBorrowedTo((prev) => ({ ...prev, t: true }));
        setStep('tens_sub');
        setPrompt(`The Hundreds digit becomes ${hA - 1}. The Tens column gains 10, making ${10 + remT}. Now what is ${10 + remT} – ${tB}?`);
      } else if (step === 'tens_sub') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const remT = tA - (borrowedFrom.t ? 1 : 0);
        const effectiveT = remT + (borrowedTo.t ? 10 : 0);
        const expected = effectiveT - tB;
        if (parseInt(ans, 10) === expected) {
          setUserDigits((prev) => ({ ...prev, t: String(expected) }));
          setStep('hundreds_sub');
          const remH = hA - (borrowedFrom.h ? 1 : 0);
          setPrompt(`Great! Finally, subtract the Hundreds: we have ${remH} Hundreds left. What is ${remH} – ${hB}?`);
          setHighlightCol('h');
          setInputVal('');
        } else {
          setFeedback(`Subtract ${tB} from ${effectiveT}. Try again.`);
        }
      } else if (step === 'hundreds_sub') {
        if (!ans.trim()) {
          setFeedback('Please enter a number first!');
          return;
        }
        const remH = hA - (borrowedFrom.h ? 1 : 0);
        const expected = remH - hB;
        if (parseInt(ans, 10) === expected) {
          setUserDigits((prev) => ({ ...prev, h: String(expected) }));
          setStep('done');
          setPrompt(`Excellent! ${problem.opA} − ${problem.opB} = ${problem.ans}.`);
          setHighlightCol(null);
          setInputVal('');
          narrate(playFeedback(true), true, `column-station-done-p${currentIdx}`);
        } else {
          setFeedback(`Subtract ${hB} from ${remH}. Try again.`);
        }
      }
    }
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
          <h3 style={{ margin: 0, color: '#ffffff', fontFamily: "'Fredoka One', Nunito, sans-serif", fontSize: 'clamp(16px, 2.5vh, 22px)' }}>
            Station B: Guided Column Method
          </h3>
          <span style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: 'clamp(11px, 1.6vh, 14px)' }}>
            Problem {currentIdx + 1} of {PROBLEMS.length}
          </span>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: '4px',
        }}>
          {/* Column Layout */}
          <div>
            <ColumnLayout
              operandA={problem.opA}
              operandB={problem.opB}
              mode={problem.type}
              userDigits={userDigits}
              carryDigits={carryDigits}
              borrowedFrom={borrowedFrom}
              borrowedTo={borrowedTo}
              highlightCol={highlightCol}
              missingDigits={{ h: false, t: false, o: false }}
            />
          </div>

          {/* Guided prompt panel */}
          <div style={{
            flex: 1,
            minWidth: '220px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1.5px solid rgba(255, 255, 255, 0.08)',
            padding: '14px',
            borderRadius: '16px',
            borderLeft: '4px solid var(--color-simulate)',
            boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}>
            <p style={{
              fontSize: 'clamp(14px, 2.2vh, 18px)',
              fontWeight: 900,
              color: '#ffffff',
              margin: '0 0 10px 0',
              lineHeight: '1.4',
            }}>
              {prompt}
            </p>

            {step === 'ones_check' || step === 'tens_check' ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleAction('no')}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    backgroundColor: '#ef4444',
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  No ❌
                </button>
                <button
                  type="button"
                  onClick={() => handleAction('yes')}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    backgroundColor: '#10b981',
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Yes ✓
                </button>
              </div>
            ) : step === 'ones_carry' || step === 'tens_carry' ? (
              <button
                type="button"
                onClick={() => handleAction('carry')}
                className="btn-gold"
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  fontSize: '13px',
                }}
              >
                {step === 'ones_carry' ? 'Carry 1 Ten ➔' : 'Carry 1 Hundred ➔'}
              </button>
            ) : step === 'ones_borrow' || step === 'tens_borrow' ? (
              <button
                type="button"
                onClick={() => handleAction('borrow')}
                className="btn-gold"
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  fontSize: '13px',
                }}
              >
                {step === 'ones_borrow' ? 'Borrow 1 Ten ➔' : 'Borrow 1 Hundred ➔'}
              </button>
            ) : step === 'done' ? (
              <div style={{
                color: '#34d399',
                fontSize: '15px',
                fontWeight: 'bold',
                textAlign: 'center',
                padding: '6px',
                textShadow: '0 0 10px rgba(52, 211, 153, 0.2)',
              }}>
                Amazing work! 🎉
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength={2}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value.replace(/[^0-9]/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAction(inputVal);
                  }}
                  style={{
                    width: '68px',
                    padding: '8px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    borderRadius: '8px',
                    border: '1.5px solid rgba(255, 255, 255, 0.15)',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    color: '#ffffff',
                    outline: 'none',
                  }}
                  placeholder="?"
                />
                <button
                  type="button"
                  onClick={() => handleAction(inputVal)}
                  className="btn-gold"
                  style={{
                    padding: '8px 14px',
                    fontSize: '13px',
                  }}
                >
                  Submit
                </button>
              </div>
            )}

            {feedback && (
              <div style={{
                color: '#f87171',
                fontSize: '12px',
                fontWeight: 'bold',
                marginTop: '6px',
              }}>
                ⚠️ {feedback}
              </div>
            )}
          </div>
        </div>
      </div>

      {step === 'done' && (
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
          {currentIdx < PROBLEMS.length - 1 ? 'Next Problem ➔' : 'Complete Station B! 🎉'}
        </button>
      )}
    </div>
  );
}
